"use client";
import React, { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";

/**
 * Reusable admin pagination bar with URL (?page=&limit=) sync,
 * rows-per-page selector, and smart ellipsis page numbers.
 */
const AdminPagination = ({
  totalItems = 0,
  currentPage = 1,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  pageSizeOptions = [10, 25, 50],
  syncUrl = true,
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalItems);

  // Sync initial page/limit from URL query params on mount
  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlLimit = Number(params.get("limit"));
    const urlPage = Number(params.get("page"));

    if (
      onRowsPerPageChange &&
      urlLimit &&
      pageSizeOptions.includes(urlLimit) &&
      urlLimit !== rowsPerPage
    ) {
      onRowsPerPageChange(urlLimit);
    }
    if (onPageChange && urlPage && urlPage >= 1 && urlPage !== currentPage) {
      onPageChange(urlPage);
    }
    // Run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateUrlParams = (nextPage, nextLimit) => {
    if (!syncUrl || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("page", String(nextPage));
    params.set("limit", String(nextLimit));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handlePageSelect = (pageNum) => {
    const clamped = Math.min(Math.max(1, pageNum), totalPages);
    if (clamped === safePage) return;
    onPageChange?.(clamped);
    updateUrlParams(clamped, rowsPerPage);
  };

  const handleLimitChange = (e) => {
    const nextLimit = Number(e.target.value) || 10;
    onRowsPerPageChange?.(nextLimit);
    onPageChange?.(1);
    updateUrlParams(1, nextLimit);
  };

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safePage > 3) pages.push("...");
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  if (totalItems === 0) return null;

  return (
    <div className="admin_pagination_bar">
      <div className="admin_pagination_left">
        <span className="admin_pagination_summary">
          Showing <strong>{startIndex + 1}–{endIndex}</strong> of{" "}
          <strong>{totalItems}</strong>
        </span>

        {onRowsPerPageChange && (
          <label className="admin_page_size_wrap">
            <span>Rows:</span>
            <select
              value={rowsPerPage}
              onChange={handleLimitChange}
              className="admin_page_size_select"
              aria-label="Rows per page"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="admin_pagination_controls">
        <button
          type="button"
          onClick={() => handlePageSelect(safePage - 1)}
          disabled={safePage === 1}
          className="admin_page_nav_btn"
          aria-label="Previous page"
        >
          <HiOutlineChevronLeft size={15} />
          <span>Prev</span>
        </button>

        <div className="admin_page_numbers">
          {pageNumbers.map((item, idx) =>
            item === "..." ? (
              <span key={`ellipsis-${idx}`} className="admin_page_ellipsis">
                ...
              </span>
            ) : (
              <button
                type="button"
                key={item}
                onClick={() => handlePageSelect(item)}
                className={`admin_page_num_btn ${
                  safePage === item ? "active" : ""
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => handlePageSelect(safePage + 1)}
          disabled={safePage === totalPages}
          className="admin_page_nav_btn"
          aria-label="Next page"
        >
          <span>Next</span>
          <HiOutlineChevronRight size={15} />
        </button>
      </div>
    </div>
  );
};

export default AdminPagination;
