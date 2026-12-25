"use client";
import React from "react";
import Link from "next/link";
import { FaUsers, FaArrowRight } from "react-icons/fa6";
import {
  MdOutlineCategory,
  MdProductionQuantityLimits,
  MdOutlineContacts,
  MdOutlineSubscriptions,
} from "react-icons/md";

const METRIC_CONFIG = {
  Users: {
    icon: <FaUsers size={22} />,
    color: "#3b82f6",
    bgColor: "rgba(59, 130, 246, 0.12)",
    tag: "Team",
    link: "/panel/add-user",
    linkText: "View Users",
  },
  Categories: {
    icon: <MdOutlineCategory size={22} />,
    color: "#10b981",
    bgColor: "rgba(16, 185, 129, 0.12)",
    tag: "Catalog",
    link: "/panel/categories",
    linkText: "Manage Categories",
  },
  "Most Popular Categories": {
    icon: <MdOutlineCategory size={22} />,
    color: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.12)",
    tag: "Featured",
    link: "/panel/categories",
    linkText: "View Popular",
  },
  Products: {
    icon: <MdProductionQuantityLimits size={22} />,
    color: "#6366f1",
    bgColor: "rgba(99, 102, 241, 0.12)",
    tag: "Catalog",
    link: "/panel/products",
    linkText: "Manage Products",
  },
  "Most Popular Products": {
    icon: <MdProductionQuantityLimits size={22} />,
    color: "#ec4899",
    bgColor: "rgba(236, 72, 153, 0.12)",
    tag: "Featured",
    link: "/panel/products",
    linkText: "View Popular",
  },
  "Contact Us": {
    icon: <MdOutlineContacts size={22} />,
    color: "#8b5cf6",
    bgColor: "rgba(139, 92, 246, 0.12)",
    tag: "Inbox",
    link: "/panel/contacts",
    linkText: "View Messages",
  },
  Subscriptions: {
    icon: <MdOutlineSubscriptions size={22} />,
    color: "#14b8a6",
    bgColor: "rgba(20, 184, 166, 0.12)",
    tag: "Audience",
    link: "/panel/subscription",
    linkText: "View Subscribers",
  },
};

const Overview = ({ title, data }) => {
  const config = METRIC_CONFIG[title] || {
    icon: <MdOutlineCategory size={22} />,
    color: "#f3971b",
    bgColor: "rgba(243, 151, 27, 0.12)",
    tag: "Live",
    link: "/panel/dashboard",
    linkText: "View Details",
  };

  const count = Array.isArray(data) ? data.length : 0;

  return (
    <div
      className="overview_box_grid modern_kpi_card"
      style={{ "--kpi-accent": config.color }}
    >
      <span className="overview_card_accent" aria-hidden="true" />
      <div className="overview_box_content">
        <div className="box_content_head">
          <div
            className="metric_icon_badge"
            style={{ color: config.color, backgroundColor: config.bgColor }}
          >
            {config.icon}
          </div>
          <span
            className="metric_tag_pill"
            style={{ color: config.color, backgroundColor: config.bgColor }}
          >
            {config.tag}
          </span>
        </div>

        <div className="metric_info">
          <p className="title">{title}</p>
          <h3 className="count">{count}</h3>
        </div>

        <div className="box_content_bottom">
          <Link href={config.link} className="metric_link">
            <span>{config.linkText}</span>
            <FaArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Overview;
