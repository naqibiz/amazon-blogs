"use client";
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import { LuRefreshCw } from "react-icons/lu";
import AdminPagination from "../AdminPagination/AdminPagination";

const DataTable = ({
  data = [],
  columns = [],
  rowsPerPage = 10,
  onEdit,
  onDelete,
  onValidity,
  onSync,
  syncingId,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(rowsPerPage);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const currentData = data.slice(startIndex, startIndex + pageSize);

  const renderCellValue = (item, column) => {
    if (column.key === "category_type") {
      const typeVal = item[column.key] || "Normal";
      const badgeTone =
        typeVal === "Most Popular"
          ? "popular"
          : typeVal.toLowerCase() === "amazon"
          ? "amazon"
          : "normal";
      return (
        <span className={`admin_cat_type_pill ${badgeTone}`}>
          {typeVal === "Most Popular" ? "★ Most Popular" : typeVal}
        </span>
      );
    }

    if (column.key === "category_slug") {
      return (
        <code className="admin_slug_code">{item[column.key] || "—"}</code>
      );
    }

    if (column.key === "action") {
      return (
        <div className="data_table_crud_action">
          {onSync &&
            /^[A-Z0-9]{10}$/i.test(item?.product_number_sin || "") && (
              <button
                type="button"
                onClick={() => onSync(item)}
                disabled={syncingId === item.id}
                className="sync_action action"
                title="Sync live price from Amazon (1 API request)"
              >
                <LuRefreshCw
                  size={13}
                  className={syncingId === item.id ? "spin_icon" : ""}
                />
                <span>{syncingId === item.id ? "Syncing..." : "Sync"}</span>
              </button>
            )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              className="action_btn edit"
              title="Edit"
            >
              <FaEdit size={14} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="action_btn delete"
              title="Delete"
            >
              <FaTrashAlt size={14} />
            </button>
          )}
        </div>
      );
    }

    if (column.key === "validity") {
      const isActive = item[column.key] === "Active";
      return (
        <div className="data_table_crud_action">
          <button
            type="button"
            onClick={() => onValidity && onValidity(item.id)}
            className={`${isActive ? "validity_active" : "validity_inactive"} action`}
          >
            {item[column.key]}
          </button>
        </div>
      );
    }

    return item[column.key];
  };

  return (
    <div className="custom_data_table modern_admin_table">
      <div className="table-responsive">
        <Table hover>
          <thead className="data_table_head">
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="data_table_body">
            {currentData.map((item) => (
              <tr key={item.id}>
                {columns.map((column) => (
                  <React.Fragment key={column.key}>
                    {column.key === "imageUrls" ? (
                      <td className="image_url_td">
                        <div className="table_thumb_box">
                          {item[column.key] && item[column.key][0]?.url ? (
                            <img
                              src={item[column.key][0].url}
                              alt={item.category_name || item.product_title || "Thumbnail"}
                              className="feature_image_url"
                            />
                          ) : (
                            <span className="table_thumb_empty">—</span>
                          )}
                        </div>
                      </td>
                    ) : (
                      <td
                        style={{
                          width: column.width || "auto",
                        }}
                      >
                        {renderCellValue(item, column)}
                      </td>
                    )}
                  </React.Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <AdminPagination
        totalItems={data.length}
        currentPage={currentPage}
        rowsPerPage={pageSize}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={setPageSize}
      />
    </div>
  );
};

export default DataTable;
