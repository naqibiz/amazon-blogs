"use client";
import React, { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/services/firebase/config";
import {
  getSubscription,
  updateSubscription,
} from "@/app/database/firebaseConfig";
import PanelHead from "../PanelHead/PanelHead";
import NotFound from "../NotFound/NotFound";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { Table } from "react-bootstrap";
import { FiUsers, FiSearch } from "react-icons/fi";
import { LuRefreshCw, LuUsers } from "react-icons/lu";
import AdminPagination from "../AdminPagination/AdminPagination";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";

const Subscriptions = () => {
  const [subscriptions, setSubscription] = useState([]);
  const [loader, setLoader] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "subscription"),
      (snapshot) => {
        const items = snapshot.docs
          .map((doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              ...data,
              createdAt: data?.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : data?.createdAt || null,
            };
          })
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime()
          );
        setSubscription(items);
        setLoader(false);
      },
      (error) => {
        console.error("Realtime subscription listener error:", error);
        setLoader(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    const minSpin = new Promise((r) => setTimeout(r, 450));
    try {
      const [items] = await Promise.all([getSubscription(), minSpin]);
      setSubscription(
        (items || []).map((item) => ({
          ...item,
          createdAt:
            item.createdAt instanceof Date
              ? item.createdAt.toISOString()
              : item.createdAt,
        }))
      );
      toast.success("Subscribers refreshed", toastStyle);
    } catch {
      await minSpin;
      toast.error("Failed to refresh subscribers", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleValidityToggle = async (id) => {
    const selectedItem = subscriptions.find((item) => item.id === id);
    if (!selectedItem) return;

    const newValidity =
      selectedItem.validity === "Active" ? "InActive" : "Active";

    try {
      setUpdatingId(id);
      await updateSubscription(id, { validity: newValidity });
    } catch (error) {
      console.error("Error updating subscription:", error);
      toast.error("Failed to update subscriber status", toastStyle);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredSubscriptions = useMemo(() => {
    if (!searchTerm.trim()) return subscriptions;
    const term = searchTerm.toLowerCase();
    return subscriptions.filter(
      (s) => s.email && s.email.toLowerCase().includes(term)
    );
  }, [subscriptions, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubscriptions.length / pageSize)
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const currentData = filteredSubscriptions.slice(
    startIndex,
    startIndex + pageSize
  );

  const activeCount = subscriptions.filter(
    (s) => s.validity === "Active"
  ).length;

  return (
    <div>
      <PanelHead tittle="Subscribers" />

      <div className="admin_form_card" style={{ marginTop: "18px" }}>
        <div className="admin_form_header">
          <div>
            <h3 className="admin_form_title">
              <FiUsers style={{ marginRight: "8px", color: "#f3971b" }} />
              Newsletter Subscriptions
            </h3>
            <p className="admin_form_subtitle">
              Manage emails registered to receive product updates and promotions
            </p>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="admin_nav_count_badge">
              {loader ? "Loading..." : `${activeCount} Active`}
            </span>
            {!loader && (
              <span
                className="admin_nav_count_badge"
                style={{
                  background: "#f1f5f9",
                  color: "#475569",
                  borderColor: "#cbd5e1",
                }}
              >
                {subscriptions.length} Total
              </span>
            )}
            <button
              type="button"
              className={`btn_table_refresh ${isRefreshing ? "spinning" : ""}`}
              onClick={handleRefresh}
              disabled={isRefreshing}
              title="Refresh Subscribers"
            >
              <LuRefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="admin_filter_toolbar" style={{ marginTop: "16px" }}>
          <div className="admin_filter_search" style={{ maxWidth: "380px" }}>
            <FiSearch className="admin_filter_search_icon" />
            <input
              type="text"
              placeholder="Search subscriber email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin_filter_input"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="admin_filter_clear"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div
          className="custom_data_table modern_admin_table"
          style={{ marginTop: "18px" }}
        >
          {loader ? (
            <div className="admin_table_skeleton">
              {[1, 2, 3, 4].map((sk) => (
                <SkeletonLoader
                  key={`sub-sk-${sk}`}
                  height={56}
                  borderRadius={10}
                />
              ))}
            </div>
          ) : filteredSubscriptions.length === 0 ? (
            <NotFound
              icon={LuUsers}
              title={
                searchTerm
                  ? "No Matching Subscribers"
                  : "No Newsletter Subscribers Yet"
              }
              description={
                searchTerm
                  ? `No subscriber found matching "${searchTerm}".`
                  : "Visitors who subscribe to your newsletter will appear here in real time."
              }
            />
          ) : (
            <>
              <div className="table-responsive">
                <Table hover>
                  <thead className="data_table_head">
                    <tr>
                      <th>Subscriber Email</th>
                      <th style={{ width: "160px" }}>Status</th>
                      <th style={{ width: "160px" }}>Subscribed Date</th>
                      <th style={{ width: "150px", textAlign: "center" }}>
                        Toggle Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="data_table_body">
                    {currentData.map((item) => {
                      const isActive = item.validity === "Active";
                      const isBusy = updatingId === item.id;
                      return (
                        <tr key={item.id}>
                          <td style={{ fontWeight: "600", color: "#0f172a" }}>
                            <a
                              href={`mailto:${item.email}`}
                              style={{ color: "#0f172a", textDecoration: "none" }}
                            >
                              {item.email}
                            </a>
                          </td>
                          <td>
                            <span
                              className={`admin_status_pill ${
                                isActive ? "active" : "inactive"
                              }`}
                            >
                              <span className="admin_status_dot" />
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td style={{ fontSize: "13px", color: "#64748b" }}>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleValidityToggle(item.id)}
                              className={`admin_toggle_btn ${
                                isActive ? "btn_deactivate" : "btn_activate"
                              }`}
                            >
                              {isBusy
                                ? "Updating..."
                                : isActive
                                ? "Deactivate"
                                : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>

              <AdminPagination
                totalItems={filteredSubscriptions.length}
                currentPage={currentPage}
                rowsPerPage={pageSize}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={setPageSize}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
