"use client";
import React, { useEffect, useState } from "react";
import Overview from "../Overview/Overview";
import { Col, Row } from "react-bootstrap";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import Link from "next/link";
import {
  FaPlus,
  FaArrowRotateRight,
  FaArrowUpRightFromSquare,
} from "react-icons/fa6";
import { toast } from "react-toastify";
import { toastStyle } from "@/utils/toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDashboardOverview } from "@/store/slices/dashboardSlice";

const CACHE_DURATION = 3 * 60 * 1000; // 3 minutes cache

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const {
    data: overviewData,
    isLoading: loader,
    lastFetched,
  } = useAppSelector((state) => state.dashboard);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const isCacheExpired =
      !lastFetched || Date.now() - lastFetched > CACHE_DURATION;
    if (isCacheExpired && !overviewData) {
      dispatch(fetchDashboardOverview());
    }
  }, [dispatch, lastFetched, overviewData]);

  const handleRefresh = async () => {
    if (isRefreshing || loader) return;
    setIsRefreshing(true);
    const minSpinDelay = new Promise((resolve) => setTimeout(resolve, 500));
    try {
      await Promise.all([
        dispatch(fetchDashboardOverview()).unwrap(),
        minSpinDelay,
      ]);
      toast.success("Dashboard overview refreshed", toastStyle);
    } catch (error) {
      await minSpinDelay;
      toast.error("Failed to refresh dashboard overview", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formattedLastUpdated = lastFetched
    ? new Date(lastFetched).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  const primaryItems = [
    { title: "Products", data: overviewData?.products?.all },
    { title: "Categories", data: overviewData?.categories?.all },
    { title: "Users", data: overviewData?.users },
    { title: "Contact Us", data: overviewData?.contactUs },
  ];

  const secondaryItems = [
    {
      title: "Most Popular Products",
      data: overviewData?.products?.mostPopular,
    },
    {
      title: "Most Popular Categories",
      data: overviewData?.categories?.mostPopular,
    },
    { title: "Subscriptions", data: overviewData?.subscriptions },
  ];

  return (
    <div className="dashboard_content_wrapper">
      {/* Modern Compact Welcome Header */}
      <div className="admin_dashboard_hero">
        <div className="hero_text">
          <h2>Welcome to ItemzFinder Admin 👋</h2>
          <p>
            Monitor activity records, manage live products, categories, and
            customer interactions in real time.
          </p>
        </div>
        <div className="hero_actions">
          <Link
            href="/panel/products/add-new-product"
            className="hero_btn primary"
          >
            <FaPlus size={14} />
            <span>Add Product</span>
          </Link>
          <Link
            href="/panel/categories/add-new-category"
            className="hero_btn secondary"
          >
            <FaPlus size={14} />
            <span>Add Category</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hero_btn secondary"
            title="Open Live Storefront"
          >
            <FaArrowUpRightFromSquare size={12} />
            <span>Live Store</span>
          </Link>
          <button
            type="button"
            className={`hero_btn icon_only ${
              loader || isRefreshing ? "spinning" : ""
            }`}
            onClick={handleRefresh}
            disabled={loader || isRefreshing}
            title="Refresh Data"
            aria-label="Refresh dashboard overview"
          >
            <FaArrowRotateRight size={14} />
          </button>
        </div>
      </div>

      <div className="dashboard_section_header">
        <div>
          <h3>Activity Record Overview</h3>
          <p className="subtitle">
            Real-time statistics across all collections
            {formattedLastUpdated ? ` · Updated ${formattedLastUpdated}` : ""}
          </p>
        </div>
      </div>

      <div className="overview_box_grid_wrapper">
        {loader && !overviewData ? (
          <>
            <Row className="g-4 mb-4">
              {[1, 2, 3, 4].map((val) => (
                <Col key={`sk-p-${val}`} xl={3} md={6} sm={12}>
                  <div className="overview_skeleton_card">
                    <SkeletonLoader height={150} borderRadius={14} />
                  </div>
                </Col>
              ))}
            </Row>
            <Row className="g-4">
              {[1, 2, 3].map((val) => (
                <Col key={`sk-s-${val}`} lg={4} md={6} sm={12}>
                  <div className="overview_skeleton_card">
                    <SkeletonLoader height={150} borderRadius={14} />
                  </div>
                </Col>
              ))}
            </Row>
          </>
        ) : (
          <>
            <Row className="g-4 mb-4">
              {primaryItems.map(
                ({ title, data }) =>
                  data && (
                    <Col key={title} xl={3} md={6} sm={12}>
                      <Overview title={title} data={data} />
                    </Col>
                  )
              )}
            </Row>
            <Row className="g-4">
              {secondaryItems.map(
                ({ title, data }) =>
                  data && (
                    <Col key={title} lg={4} md={6} sm={12}>
                      <Overview title={title} data={data} />
                    </Col>
                  )
              )}
            </Row>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
