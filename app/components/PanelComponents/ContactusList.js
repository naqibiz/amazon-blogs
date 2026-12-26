"use client";
import React, { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/services/firebase/config";
import { getContactUs } from "@/app/database/firebaseConfig";
import PanelHead from "../PanelHead/PanelHead";
import NotFound from "../NotFound/NotFound";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { Modal, Table } from "react-bootstrap";
import { FiMail, FiSearch } from "react-icons/fi";
import { LuMail, LuRefreshCw } from "react-icons/lu";
import AdminPagination from "../AdminPagination/AdminPagination";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";

const ContactusList = () => {
  const [contactList, setContactList] = useState([]);
  const [loader, setLoader] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "contactus"),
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
        setContactList(items);
        setLoader(false);
      },
      (error) => {
        console.error("Realtime contact listener error:", error);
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
      const [items] = await Promise.all([getContactUs(), minSpin]);
      setContactList(
        (items || []).map((item) => ({
          ...item,
          createdAt:
            item.createdAt instanceof Date
              ? item.createdAt.toISOString()
              : item.createdAt,
        }))
      );
      toast.success("Contact inquiries refreshed", toastStyle);
    } catch {
      await minSpin;
      toast.error("Failed to refresh inquiries", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredContacts = useMemo(() => {
    if (!searchTerm.trim()) return contactList;
    const term = searchTerm.toLowerCase();
    return contactList.filter(
      (c) =>
        (c.fullname && c.fullname.toLowerCase().includes(term)) ||
        (c.email && c.email.toLowerCase().includes(term)) ||
        (c.message && c.message.toLowerCase().includes(term))
    );
  }, [contactList, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredContacts.length / pageSize)
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const currentData = filteredContacts.slice(
    startIndex,
    startIndex + pageSize
  );

  return (
    <>
      {/* View Message Modal */}
      <Modal
        show={!!selectedMessage}
        onHide={() => setSelectedMessage(null)}
        centered
        dialogClassName="admin_confirm_modal"
      >
        <Modal.Header closeButton style={{ borderBottom: "1px solid #f1f5f9" }}>
          <Modal.Title
            style={{ fontSize: "17px", fontWeight: "700", color: "#0f172a" }}
          >
            Message from {selectedMessage?.fullname || "Customer"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ fontSize: "14px", color: "#334155" }}>
          <div
            style={{
              marginBottom: "14px",
              paddingBottom: "12px",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            <p
              style={{
                margin: "0 0 6px 0",
                color: "#64748b",
                fontSize: "13px",
              }}
            >
              <strong>Email:</strong>{" "}
              <a
                href={`mailto:${selectedMessage?.email}`}
                style={{ color: "#d97706", fontWeight: 500 }}
              >
                {selectedMessage?.email}
              </a>
            </p>
            <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
              <strong>Received:</strong>{" "}
              {selectedMessage?.createdAt
                ? new Date(selectedMessage.createdAt).toLocaleString()
                : "N/A"}
            </p>
          </div>
          <div>
            <strong
              style={{
                color: "#0f172a",
                display: "block",
                marginBottom: "8px",
              }}
            >
              Message:
            </strong>
            <div
              style={{
                background: "#f8fafc",
                padding: "14px",
                borderRadius: "10px",
                whiteSpace: "pre-wrap",
                lineHeight: "1.6",
                color: "#1e293b",
                border: "1px solid #e2e8f0",
              }}
            >
              {selectedMessage?.message}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #f1f5f9", gap: "10px" }}>
          <button
            type="button"
            className="btn_modal_cancel"
            style={{ flex: "0 0 auto", padding: "0 18px" }}
            onClick={() => setSelectedMessage(null)}
          >
            Close
          </button>
          {selectedMessage?.email && (
            <a
              href={`mailto:${selectedMessage.email}?subject=Reply to your inquiry on ItemzFinder`}
              className="admin_quick_add_btn"
              style={{ textDecoration: "none", height: "40px" }}
            >
              Reply via Email
            </a>
          )}
        </Modal.Footer>
      </Modal>

      <div>
        <PanelHead tittle="Contact Inquiries" />

        <div className="admin_form_card" style={{ marginTop: "18px" }}>
          <div className="admin_form_header">
            <div>
              <h3 className="admin_form_title">
                <FiMail style={{ marginRight: "8px", color: "#f3971b" }} />
                Customer Messages
              </h3>
              <p className="admin_form_subtitle">
                Review inquiries submitted from the website Contact Us page
              </p>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="admin_nav_count_badge">
                {loader
                  ? "Loading..."
                  : `${contactList.length} Total ${
                      contactList.length === 1 ? "Inquiry" : "Inquiries"
                    }`}
              </span>
              <button
                type="button"
                className={`btn_table_refresh ${
                  isRefreshing ? "spinning" : ""
                }`}
                onClick={handleRefresh}
                disabled={isRefreshing}
                title="Refresh Inquiries"
              >
                <LuRefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Search Toolbar */}
          <div className="admin_filter_toolbar" style={{ marginTop: "16px" }}>
            <div className="admin_filter_search" style={{ maxWidth: "420px" }}>
              <FiSearch className="admin_filter_search_icon" />
              <input
                type="text"
                placeholder="Search by name, email, or message..."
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

          {/* Table Container */}
          <div
            className="custom_data_table modern_admin_table"
            style={{ marginTop: "18px" }}
          >
            {loader ? (
              <div className="admin_table_skeleton">
                {[1, 2, 3, 4].map((sk) => (
                  <SkeletonLoader
                    key={`contact-sk-${sk}`}
                    height={56}
                    borderRadius={10}
                  />
                ))}
              </div>
            ) : filteredContacts.length === 0 ? (
              <NotFound
                icon={LuMail}
                title={
                  searchTerm
                    ? "No Matching Inquiries"
                    : "No Contact Messages Yet"
                }
                description={
                  searchTerm
                    ? `No inquiries found matching "${searchTerm}".`
                    : "Messages submitted through the Contact Us form will appear here in real time."
                }
              />
            ) : (
              <>
                <div className="table-responsive">
                  <Table hover>
                    <thead className="data_table_head">
                      <tr>
                        <th style={{ width: "200px" }}>Full Name</th>
                        <th style={{ width: "240px" }}>Email</th>
                        <th>Message Snippet</th>
                        <th style={{ width: "140px" }}>Date</th>
                        <th style={{ width: "120px", textAlign: "center" }}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="data_table_body">
                      {currentData.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: "600", color: "#0f172a" }}>
                            {item.fullname || "Anonymous"}
                          </td>
                          <td>
                            <a
                              href={`mailto:${item.email}`}
                              style={{ color: "#2563eb", textDecoration: "none" }}
                            >
                              {item.email}
                            </a>
                          </td>
                          <td style={{ color: "#475569", maxWidth: "320px" }}>
                            <div
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {item.message}
                            </div>
                          </td>
                          <td style={{ fontSize: "13px", color: "#64748b" }}>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              className="admin_table_btn"
                              onClick={() => setSelectedMessage(item)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>

                <AdminPagination
                  totalItems={filteredContacts.length}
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
    </>
  );
};

export default ContactusList;
