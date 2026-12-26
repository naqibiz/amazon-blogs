"use client";
import React, { useEffect, useState, useMemo } from "react";
import PanelHead from "../../PanelHead/PanelHead";
import DataTable from "../../DataTable/DataTable";
import { deleteCategoryCollections } from "@/app/database/firebaseConfig";
import { Modal } from "react-bootstrap";
import NotFound from "../../NotFound/NotFound";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchCategories } from "@/src/store/slices/categorySlice";
import { invalidateDashboardCache } from "@/src/store/slices/dashboardSlice";
import { FiSearch, FiPlus } from "react-icons/fi";
import { LuAlertTriangle, LuLayers, LuRefreshCw } from "react-icons/lu";
import SkeletonLoader from "../../SkeletonLoader/SkeletonLoader";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import Link from "next/link";

const CategoryList = () => {
  const dispatch = useAppDispatch();
  const {
    items: categoryItems,
    isLoading,
    lastFetched,
  } = useAppSelector((state) => state.categories);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loaderDelete, setLoaderDelete] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [dataId, setDataId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const router = useRouter();

  useEffect(() => {
    if (!lastFetched && categoryItems.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, lastFetched, categoryItems.length]);

  const handleRefresh = async () => {
    if (isRefreshing || isLoading) return;
    setIsRefreshing(true);
    const minSpin = new Promise((r) => setTimeout(r, 450));
    try {
      await Promise.all([dispatch(fetchCategories()).unwrap(), minSpin]);
      toast.success("Categories refreshed", toastStyle);
    } catch {
      await minSpin;
      toast.error("Failed to refresh categories", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDeleteClose = () => {
    if (loaderDelete) return;
    setShowDelete(false);
    setDataId("");
    setCategoryName("");
  };

  const handleUpdate = (id) => {
    router.push(`/panel/categories/add-new-category?id=${id}`);
  };

  const handleDelete = (id) => {
    const selectedCategory = categoryItems.find((item) => item.id === id);
    setDataId(id);
    setCategoryName(selectedCategory?.category_name || "this category");
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    try {
      setLoaderDelete(true);
      await deleteCategoryCollections(dataId);
      dispatch(invalidateDashboardCache());
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category", toastStyle);
    } finally {
      setLoaderDelete(false);
      setShowDelete(false);
      setDataId("");
      setCategoryName("");
    }
  };

  const filteredCategories = useMemo(() => {
    return categoryItems.filter((item) => {
      const matchesSearch =
        !searchTerm.trim() ||
        (item.category_name &&
          item.category_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.category_slug &&
          item.category_slug.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType =
        typeFilter === "ALL" ||
        (typeFilter === "POPULAR" && item.category_type === "Most Popular");

      return matchesSearch && matchesType;
    });
  }, [categoryItems, searchTerm, typeFilter]);

  const columns = [
    { key: "imageUrls", label: "Image" },
    { key: "category_name", label: "Category Name" },
    { key: "category_slug", label: "Category Slug" },
    { key: "category_type", label: "Category Type" },
    { key: "action", label: "Action", width: "130px" },
  ];

  const showSkeleton = (isLoading || !lastFetched) && categoryItems.length === 0;

  return (
    <>
      <Modal
        show={showDelete}
        onHide={handleDeleteClose}
        backdrop="static"
        keyboard={!loaderDelete}
        centered
        dialogClassName="admin_confirm_modal"
      >
        <Modal.Body className="confirm_modal_body">
          <div className="confirm_modal_icon">
            <LuAlertTriangle size={24} />
          </div>
          <h4 className="confirm_modal_title">Delete Category</h4>
          <p className="confirm_modal_text">
            Are you sure you want to delete{" "}
            <strong>&ldquo;{categoryName}&rdquo;</strong>? This action cannot be
            undone and may affect associated products.
          </p>
          <div className="confirm_modal_actions">
            <button
              type="button"
              className="btn_modal_cancel"
              onClick={handleDeleteClose}
              disabled={loaderDelete}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn_modal_delete"
              onClick={confirmDelete}
              disabled={loaderDelete}
            >
              {loaderDelete ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <div>
        <PanelHead tittle="Categories" />

        <div className="admin_form_card" style={{ marginTop: "18px" }}>
          {/* Top Filter & Action Toolbar */}
          <div className="admin_filter_toolbar">
            <div className="admin_filter_search">
              <FiSearch className="admin_filter_search_icon" />
              <input
                type="text"
                placeholder="Search categories by name or slug..."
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

            <div className="admin_filter_actions">
              <div className="admin_filter_tabs">
                <button
                  type="button"
                  onClick={() => setTypeFilter("ALL")}
                  className={`admin_filter_tab ${
                    typeFilter === "ALL" ? "active" : ""
                  }`}
                >
                  {showSkeleton ? "All (...)" : `All (${categoryItems.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setTypeFilter("POPULAR")}
                  className={`admin_filter_tab ${
                    typeFilter === "POPULAR" ? "active" : ""
                  }`}
                >
                  Most Popular (
                  {showSkeleton
                    ? "..."
                    : categoryItems.filter(
                        (c) => c.category_type === "Most Popular"
                      ).length}
                  )
                </button>
              </div>

              <button
                type="button"
                className={`btn_table_refresh ${
                  isLoading || isRefreshing ? "spinning" : ""
                }`}
                onClick={handleRefresh}
                disabled={isLoading || isRefreshing}
                title="Refresh Categories"
              >
                <LuRefreshCw size={15} />
              </button>

              <Link
                href="/panel/categories/add-new-category"
                className="admin_quick_add_btn"
              >
                <FiPlus size={15} /> Add Category
              </Link>
            </div>
          </div>

          {/* Table Container */}
          <div
            className="data_table category_data_table"
            style={{ marginTop: "18px" }}
          >
            {showSkeleton ? (
              <div className="admin_table_skeleton">
                {[1, 2, 3, 4, 5].map((sk) => (
                  <SkeletonLoader key={`cat-sk-${sk}`} height={58} borderRadius={10} />
                ))}
              </div>
            ) : filteredCategories.length === 0 ? (
              <NotFound
                icon={LuLayers}
                title={
                  searchTerm ? "No Matching Categories" : "No Categories Yet"
                }
                description={
                  searchTerm
                    ? `No categories found matching "${searchTerm}".`
                    : "Create your first category to organize storefront products."
                }
              />
            ) : (
              <DataTable
                data={filteredCategories}
                columns={columns}
                rowsPerPage={10}
                onEdit={handleUpdate}
                onDelete={handleDelete}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryList;
