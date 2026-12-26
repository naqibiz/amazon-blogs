"use client";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { toggleSidebar } from "@/store/slices/uiSlice";
import UseSidebarNavigation from "../UseSidebarNavigation/UseSidebarNavigation";
import useAuthRedirect from "../useAuthRedirect/useAuthRedirect";

const MainLayoutComp = ({ children }) => {
  const dispatch = useDispatch();
  const { isCheckingAuth } = useAuthRedirect();
  const isSidebarCollapsed = useSelector(
    (state) => state.ui.isSidebarCollapsed
  );

  if (isCheckingAuth) {
    return (
      <div className="panel_auth_verifying" role="status" aria-live="polite">
        <div className="auth_verifying_spinner" />
        <p>Verifying admin session...</p>
      </div>
    );
  }

  return (
    <div
      className={`admin_panel_body ${
        isSidebarCollapsed ? "sidebar_collapsed" : ""
      }`}
    >
      <aside className="sidebar_layout">
        <button
          type="button"
          className="sidebar_collapse_toggle"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isSidebarCollapsed ? (
            <FiChevronRight size={16} />
          ) : (
            <FiChevronLeft size={16} />
          )}
        </button>
        <div className="sidebar_layout_inner">
          <UseSidebarNavigation />
        </div>
      </aside>
      <main className="panel_content_layout">{children}</main>
    </div>
  );
};

export default MainLayoutComp;
