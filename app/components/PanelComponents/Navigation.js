"use client";
import React, { useEffect, useMemo, useState } from "react";
import PanelHead from "../PanelHead/PanelHead";
import { Col, Form, Modal, Row } from "react-bootstrap";
import InputFormControl from "../InputFormControl/InputFormControl";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import {
  LuRefreshCw,
  LuCompass,
  LuLayers,
  LuFileText,
  LuAlertTriangle,
  LuSearch,
  LuCheck,
  LuX,
} from "react-icons/lu";
import { MdOutlineCategory } from "react-icons/md";
import Dropdown from "../Dropdown/Dropdown";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { toast } from "react-toastify";
import { toastStyle } from "@/utils/toast";
import { slugifyCategoryName } from "@/utils/productUrl";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createNavigationItem,
  editNavigationItem,
  fetchNavigations,
  removeNavigationItem,
} from "@/store/slices/navSlice";
import { fetchCategories } from "@/store/slices/categorySlice";

const SYSTEM_PAGE_PRESETS = [
  { label: "Home", url: "/" },
  { label: "All Products", url: "/products" },
  { label: "Top Deals", url: "/products?sort=discount_desc" },
  { label: "Contact Us", url: "/contact-us" },
  { label: "Custom Path", url: "" },
];

const INITIAL_FORM = {
  link_type: "category",
  category: "",
  nav_name: "",
  categories: [],
  page_preset: "Home",
  page_url: "/",
  show_in_header: true,
};

const Navigation = () => {
  const dispatch = useAppDispatch();
  const {
    items: navigationItems,
    isLoading: navLoading,
    isMutating,
    lastFetched,
  } = useAppSelector((state) => state.navigation);
  const { items: categoryItems, lastFetched: catLastFetched } = useAppSelector(
    (state) => state.categories
  );

  const [form, setForm] = useState(INITIAL_FORM);
  const [catSearch, setCatSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({ id: "", name: "" });

  const updateStatus = Boolean(editingId);

  useEffect(() => {
    if (!lastFetched && navigationItems.length === 0) {
      dispatch(fetchNavigations());
    }
    if (!catLastFetched && categoryItems.length === 0) {
      dispatch(fetchCategories());
    }
  }, [
    dispatch,
    lastFetched,
    navigationItems.length,
    catLastFetched,
    categoryItems.length,
  ]);

  const toCategorySlug = (catOrName = "") => {
    if (catOrName && typeof catOrName === "object") {
      return (
        catOrName.category_slug ||
        slugifyCategoryName(catOrName.category_name || "")
      );
    }
    return slugifyCategoryName(catOrName);
  };

  const selectedSingleCategory = categoryItems.find(
    (item) => item.category_name === form.category
  );
  const categoryTypeSlug = form.category
    ? selectedSingleCategory?.category_slug || toCategorySlug(form.category)
    : "";

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categoryItems;
    return categoryItems.filter((c) =>
      c?.category_name?.toLowerCase().includes(q)
    );
  }, [categoryItems, catSearch]);

  const handleLinkTypeChange = (type) => {
    setForm((prev) => {
      if (type === "page" && !prev.page_url) {
        return {
          ...prev,
          link_type: type,
          page_preset: "Home",
          page_url: "/",
          nav_name: prev.nav_name || "Home",
        };
      }
      return { ...prev, link_type: type };
    });
  };

  const handlePagePresetChange = (preset) => {
    setForm((prev) => ({
      ...prev,
      page_preset: preset.label,
      page_url: preset.url,
      nav_name:
        preset.label !== "Custom Path" && !editingId
          ? preset.label
          : prev.nav_name,
    }));
  };

  const toggleMultiCategory = (cat) => {
    const slug = toCategorySlug(cat);
    if (!slug) return;
    setForm((prev) => {
      const exists = prev.categories.some(
        (c) => (c.category_slug || toCategorySlug(c.category_name)) === slug
      );
      const next = exists
        ? prev.categories.filter(
            (c) => (c.category_slug || toCategorySlug(c.category_name)) !== slug
          )
        : [
            ...prev.categories,
            { category_name: cat.category_name, category_slug: slug },
          ];
      return { ...prev, categories: next };
    });
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setCatSearch("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nav_name.trim()) {
      toast.error("Please enter a Menu Display Name", toastStyle);
      return;
    }

    let payload = {
      nav_name: form.nav_name.trim(),
      link_type: form.link_type,
      show_in_header: form.show_in_header,
      category: "",
      category_type: "",
      categories: [],
      page_url: "",
      type: "",
    };

    if (form.link_type === "category") {
      if (!form.category) {
        toast.error("Please select a category", toastStyle);
        return;
      }
      const selectedCategory = categoryItems.find(
        (item) => item.category_name === form.category
      );
      payload = {
        ...payload,
        category: form.category,
        category_type: categoryTypeSlug,
        type: selectedCategory?.category_type || "",
      };
    } else if (form.link_type === "multi_category") {
      if (form.categories.length === 0) {
        toast.error("Select at least one category", toastStyle);
        return;
      }
      payload = {
        ...payload,
        categories: form.categories,
        type: "Multi Category",
      };
    } else if (form.link_type === "page") {
      if (!form.page_url.trim()) {
        toast.error("Please enter a valid page path (e.g. /products)", toastStyle);
        return;
      }
      const normalizedUrl = form.page_url.trim().startsWith("/")
        ? form.page_url.trim()
        : `/${form.page_url.trim()}`;
      payload = {
        ...payload,
        page_url: normalizedUrl,
        type: "System Page",
      };
    }

    if (editingId) {
      await dispatch(
        editNavigationItem({ id: editingId, updatedData: payload })
      );
      setEditingId(null);
    } else {
      await dispatch(createNavigationItem(payload));
    }

    handleReset();
  };

  const handleEdit = (item) => {
    const inferredType =
      item.link_type ||
      (Array.isArray(item.categories) && item.categories.length > 0
        ? "multi_category"
        : item.page_url
        ? "page"
        : "category");

    const matchingPreset = SYSTEM_PAGE_PRESETS.find(
      (p) => p.url && p.url === item.page_url
    );

    setForm({
      link_type: inferredType,
      category: item.category || "",
      nav_name: item.nav_name || "",
      categories: Array.isArray(item.categories) ? item.categories : [],
      page_preset: matchingPreset ? matchingPreset.label : "Custom Path",
      page_url: item.page_url || "/",
      show_in_header: item.show_in_header !== false,
    });
    setEditingId(item.id);
  };

  const openDeleteModal = (item) => {
    setDeleteTarget({ id: item.id, name: item.nav_name || "this link" });
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget.id) return;
    await dispatch(removeNavigationItem(deleteTarget.id));
    if (editingId === deleteTarget.id) {
      handleReset();
    }
    setShowDelete(false);
    setDeleteTarget({ id: "", name: "" });
  };

  const refreshNavList = async () => {
    if (isRefreshing || navLoading) return;
    setIsRefreshing(true);
    const minSpin = new Promise((r) => setTimeout(r, 450));
    try {
      await Promise.all([dispatch(fetchNavigations()).unwrap(), minSpin]);
      toast.success("Navigation links refreshed", toastStyle);
    } catch {
      await minSpin;
      toast.error("Failed to refresh navigation links", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getItemTypeMeta = (item) => {
    const t =
      item?.link_type ||
      (Array.isArray(item?.categories) && item.categories.length > 0
        ? "multi_category"
        : item?.page_url
        ? "page"
        : "category");

    if (t === "multi_category") {
      return {
        label: "Multi-Category",
        badgeClass: "multi",
        icon: <LuLayers size={18} />,
        detail: `${item?.categories?.length || 0} categories`,
      };
    }
    if (t === "page") {
      return {
        label: "Page",
        badgeClass: "page",
        icon: <LuFileText size={18} />,
        detail: item?.page_url || "/",
      };
    }
    return {
      label: "Category",
      badgeClass: "category",
      icon: <LuCompass size={18} />,
      detail: item?.category || "Uncategorized",
    };
  };

  return (
    <>
      <Modal
        show={showDelete}
        onHide={() => !isMutating && setShowDelete(false)}
        backdrop="static"
        keyboard={!isMutating}
        centered
        dialogClassName="admin_confirm_modal"
      >
        <Modal.Body className="confirm_modal_body">
          <div className="confirm_modal_icon">
            <LuAlertTriangle size={24} />
          </div>
          <h4 className="confirm_modal_title">Delete Navigation Link</h4>
          <p className="confirm_modal_text">
            Are you sure you want to remove{" "}
            <strong>&ldquo;{deleteTarget.name}&rdquo;</strong>? It will no longer
            appear in the website header navigation.
          </p>
          <div className="confirm_modal_actions">
            <button
              type="button"
              className="btn_modal_cancel"
              onClick={() => setShowDelete(false)}
              disabled={isMutating}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn_modal_delete"
              onClick={confirmDelete}
              disabled={isMutating}
            >
              {isMutating ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <div className="panel_navigation_page">
        <PanelHead tittle="Navigation Menu" />

        <div className="navigation_wrapper panel_middle_content">
          <Row className="g-4 align-items-start">
            {/* Left Column: Create / Edit Form Card */}
            <Col xl={6} lg={12}>
              <div
                className={`admin_form_card nav_form_sticky ${
                  updateStatus ? "is_editing_card" : ""
                }`}
              >
                <div className="admin_card_header">
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <LuCompass size={20} color="#f3971b" />
                      <h4>
                        {updateStatus
                          ? "Edit Navigation Link"
                          : "Create Navigation Link"}
                      </h4>
                    </div>
                    {updateStatus && (
                      <span className="editing_pill_badge">Editing</span>
                    )}
                  </div>
                  <p>
                    {updateStatus
                      ? "Update this menu item's destination or display label."
                      : "Add a category, multi-category dropdown, or system page link to the header."}
                  </p>
                </div>

                <Form onSubmit={handleSubmit} className="admin_card_body">
                  <div className="form_group_field">
                    <label className="nav_field_label">Link Type</label>
                    <div className="admin_nav_type_tabs" role="tablist">
                      <button
                        type="button"
                        className={`nav_type_tab ${
                          form.link_type === "category" ? "active" : ""
                        }`}
                        onClick={() => handleLinkTypeChange("category")}
                      >
                        <LuCompass size={14} />
                        <span>Category</span>
                      </button>
                      <button
                        type="button"
                        className={`nav_type_tab ${
                          form.link_type === "multi_category" ? "active" : ""
                        }`}
                        onClick={() => handleLinkTypeChange("multi_category")}
                      >
                        <LuLayers size={14} />
                        <span>Multi-Category</span>
                      </button>
                      <button
                        type="button"
                        className={`nav_type_tab ${
                          form.link_type === "page" ? "active" : ""
                        }`}
                        onClick={() => handleLinkTypeChange("page")}
                      >
                        <LuFileText size={14} />
                        <span>System Page</span>
                      </button>
                    </div>
                  </div>

                  {form.link_type === "category" && (
                    <>
                      <div className="form_group_field">
                        <Dropdown
                          label="Linked Category"
                          searchable={true}
                          searchPlaceholder="Search categories..."
                          selectedValue={form.category}
                          setSelectedValue={(selectedCategory) =>
                            setForm((prev) => ({
                              ...prev,
                              category: selectedCategory?.category_name || "",
                              nav_name:
                                prev.nav_name ||
                                selectedCategory?.category_name ||
                                "",
                            }))
                          }
                          data={categoryItems}
                          searchKey="category_name"
                          displayKey="category_name"
                        />
                      </div>

                      <div className="form_group_field">
                        <InputFormControl
                          required={true}
                          label="Category Slug (Auto Generated)"
                          type="text"
                          name="category_type"
                          value={categoryTypeSlug}
                          readOnly
                          placeholder="e.g. women-clothes"
                        />
                      </div>
                    </>
                  )}

                  {form.link_type === "multi_category" && (
                    <div className="form_group_field">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="nav_field_label mb-0">
                          Select Categories ({form.categories.length} selected)
                        </label>
                        {form.categories.length > 0 && (
                          <button
                            type="button"
                            className="clear_cats_btn"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, categories: [] }))
                            }
                          >
                            Clear all
                          </button>
                        )}
                      </div>

                      {form.categories.length > 0 && (
                        <div className="selected_cats_chips">
                          {form.categories.map((cat) => {
                            const slug =
                              cat.category_slug ||
                              toCategorySlug(cat.category_name);
                            return (
                              <span key={slug} className="selected_cat_chip">
                                {cat.category_name}
                                <button
                                  type="button"
                                  onClick={() => toggleMultiCategory(cat)}
                                  aria-label={`Remove ${cat.category_name}`}
                                >
                                  <LuX size={12} />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <div className="multi_cat_picker">
                        <div className="multi_cat_search">
                          <LuSearch size={14} />
                          <input
                            type="text"
                            placeholder="Filter categories..."
                            value={catSearch}
                            onChange={(e) => setCatSearch(e.target.value)}
                          />
                        </div>
                        <div className="multi_cat_list">
                          {filteredCategories.length > 0 ? (
                            filteredCategories.map((cat, idx) => {
                              const slug = toCategorySlug(cat);
                              const isChecked = form.categories.some(
                                (c) =>
                                  (c.category_slug ||
                                    toCategorySlug(c.category_name)) === slug
                              );
                              return (
                                <button
                                  type="button"
                                  key={cat.id || idx}
                                  className={`multi_cat_option ${
                                    isChecked ? "selected" : ""
                                  }`}
                                  onClick={() => toggleMultiCategory(cat)}
                                >
                                  <span className="multi_cat_checkbox">
                                    {isChecked && <LuCheck size={12} />}
                                  </span>
                                  <span>{cat.category_name}</span>
                                </button>
                              );
                            })
                          ) : (
                            <p className="multi_cat_empty">
                              No matching categories
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {form.link_type === "page" && (
                    <>
                      <div className="form_group_field">
                        <label className="nav_field_label">
                          Quick Page Presets
                        </label>
                        <div className="page_presets_grid">
                          {SYSTEM_PAGE_PRESETS.map((preset) => (
                            <button
                              type="button"
                              key={preset.label}
                              className={`page_preset_chip ${
                                form.page_preset === preset.label
                                  ? "active"
                                  : ""
                              }`}
                              onClick={() => handlePagePresetChange(preset)}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form_group_field">
                        <InputFormControl
                          required={true}
                          label="Page Route / URL Path"
                          type="text"
                          name="page_url"
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              page_url: e.target.value,
                            }))
                          }
                          value={form.page_url}
                          placeholder="e.g. /products?sort=discount_desc"
                        />
                      </div>
                    </>
                  )}

                  <div className="form_group_field">
                    <InputFormControl
                      required={true}
                      label="Menu Display Name"
                      type="text"
                      name="nav_name"
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          nav_name: e.target.value,
                        }))
                      }
                      value={form.nav_name}
                      placeholder={
                        form.link_type === "page"
                          ? "e.g. Top Deals"
                          : form.link_type === "multi_category"
                          ? "e.g. Fashion & Apparel"
                          : "e.g. Women Fashion"
                      }
                    />
                  </div>

                  <label className="nav_switch_row">
                    <span className="nav_switch_control">
                      <input
                        type="checkbox"
                        checked={form.show_in_header}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            show_in_header: e.target.checked,
                          }))
                        }
                      />
                      <span className="nav_switch_slider" />
                    </span>
                    <span className="nav_switch_text">
                      Show in website top navigation bar
                    </span>
                  </label>

                  <div className="admin_card_actions d-flex gap-2">
                    <button
                      type="submit"
                      className="nav_submit_btn"
                      disabled={isMutating}
                    >
                      {isMutating
                        ? "Saving..."
                        : updateStatus
                        ? "Save Changes"
                        : "+ Add to Navigation"}
                    </button>
                    {updateStatus && (
                      <button
                        type="button"
                        className="btn_cancel_edit"
                        onClick={handleReset}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </Form>
              </div>
            </Col>

            {/* Right Column: Active Navigation List Card */}
            <Col xl={6} lg={12}>
              <div className="admin_form_card">
                <div className="admin_card_header d-flex justify-content-between align-items-center gap-2">
                  <div>
                    <h4>Active Menu Links</h4>
                    <p>
                      Manage header links, category dropdowns, and system page
                      routes.
                    </p>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-shrink-0">
                    <span className="count_pill_badge">
                      {navLoading
                        ? "Loading..."
                        : `${navigationItems.length} ${
                            navigationItems.length === 1 ? "Link" : "Links"
                          }`}
                    </span>
                    <button
                      type="button"
                      className={`btn_table_refresh ${
                        navLoading || isRefreshing ? "spinning" : ""
                      }`}
                      onClick={refreshNavList}
                      disabled={navLoading || isRefreshing}
                      title="Refresh List"
                    >
                      <LuRefreshCw size={14} />
                    </button>
                  </div>
                </div>

                <div className="admin_card_body">
                  {navLoading && navigationItems.length === 0 ? (
                    <div className="admin_nav_items_list">
                      {[1, 2, 3, 4].map((sk) => (
                        <div className="nav_skeleton_card" key={`nav-sk-${sk}`}>
                          <SkeletonLoader height={68} borderRadius={12} />
                        </div>
                      ))}
                    </div>
                  ) : navigationItems && navigationItems.length > 0 ? (
                    <div className="admin_nav_items_list">
                      {navigationItems.map((item, i) => {
                        const meta = getItemTypeMeta(item);
                        const isVisible =
                          item?.show_in_header !== false &&
                          (item?.link_type === "page" ||
                            item?.link_type === "multi_category" ||
                            item?.show_in_header === true ||
                            item?.type === "Most Popular");

                        return (
                          <div
                            className={`admin_nav_item_card ${
                              editingId === item.id ? "is_editing" : ""
                            }`}
                            key={item.id || i}
                          >
                            <div className="nav_card_left">
                              <div className="nav_card_icon">{meta.icon}</div>
                              <div className="nav_card_info">
                                <div className="nav_card_title_row">
                                  <p className="item_name mb-0">
                                    {item?.nav_name}
                                  </p>
                                  <span
                                    className={`nav_type_badge ${meta.badgeClass}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>
                                <div className="item_meta d-flex align-items-center gap-2 flex-wrap mt-1">
                                  <span className="cat_name">
                                    <MdOutlineCategory size={13} />
                                    {meta.detail}
                                  </span>
                                  <span
                                    className={`nav_status_dot ${
                                      isVisible ? "visible" : "hidden"
                                    }`}
                                  >
                                    {isVisible ? "Header Live" : "Hidden"}
                                  </span>
                                </div>
                                {Array.isArray(item?.categories) &&
                                  item.categories.length > 0 && (
                                    <div className="nav_card_subcats">
                                      {item.categories.map((sub, idx) => (
                                        <span
                                          key={
                                            sub.category_slug ||
                                            sub.category_type ||
                                            idx
                                          }
                                          className="nav_subcat_tag"
                                        >
                                          {sub.category_name}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            </div>

                            <div className="nav_card_actions d-flex align-items-center gap-2">
                              <button
                                type="button"
                                className="action_btn edit"
                                onClick={() => handleEdit(item)}
                                title="Edit"
                              >
                                <FaEdit size={14} />
                              </button>
                              <button
                                type="button"
                                className="action_btn delete"
                                onClick={() => openDeleteModal(item)}
                                title="Delete"
                              >
                                <FaTrashAlt size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="empty_nav_state text-center py-5">
                      <LuCompass size={40} color="#cbd5e1" className="mb-2" />
                      <p className="fw-semibold text-secondary mb-1">
                        No Navigation Items Found
                      </p>
                      <small className="text-muted">
                        Use the form on the left to add your first menu link.
                      </small>
                    </div>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
};

export default Navigation;
