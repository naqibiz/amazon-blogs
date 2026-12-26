"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  addBannerSetting,
  deleteBannerSettingImage,
  deleteMultipleBannerImages,
  updateBannerStatus,
} from "@/services/firebase/banners.service";
import { Form, Modal } from "react-bootstrap";
import SkeletonLoader from "@/app/components/SkeletonLoader/SkeletonLoader";
import NotFound from "@/app/components/NotFound/NotFound";
import PanelHead from "@/app/components/PanelHead/PanelHead";
import { MdOutlineCloudUpload } from "react-icons/md";
import {
  FiImage,
  FiTrash2,
  FiInfo,
  FiUploadCloud,
  FiX,
  FiEye,
  FiEyeOff,
  FiCheck,
} from "react-icons/fi";
import { LuAlertTriangle, LuImage, LuRefreshCw } from "react-icons/lu";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchBanners } from "@/src/store/slices/bannerSlice";

const FrontBannerSetting = () => {
  const dispatch = useAppDispatch();
  const {
    items: bannerDocs,
    isLoading,
    lastFetched,
  } = useAppSelector((state) => state.banners);

  const fileInputRef = useRef(null);
  const [pendingItems, setPendingItems] = useState([]); // { file, previewUrl }
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedPaths, setSelectedPaths] = useState([]);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteMode, setDeleteMode] = useState("single"); // "single" | "bulk"
  const [deleteTarget, setDeleteTarget] = useState(null);

  const liveBanners = useMemo(() => {
    return Array.isArray(bannerDocs) && bannerDocs.length > 0
      ? bannerDocs[0]?.imageUrls || []
      : [];
  }, [bannerDocs]);

  const getBannerKey = (banner) => banner?.path || banner?.url || "";

  useEffect(() => {
    if (!lastFetched && bannerDocs.length === 0) {
      dispatch(fetchBanners());
    }
  }, [dispatch, lastFetched, bannerDocs.length]);

  useEffect(() => {
    // Prune selections that no longer exist
    const validKeys = new Set(liveBanners.map(getBannerKey).filter(Boolean));
    setSelectedPaths((prev) => prev.filter((k) => validKeys.has(k)));
  }, [liveBanners]);

  useEffect(() => {
    return () => {
      pendingItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [pendingItems]);

  const handleRefresh = async () => {
    if (isRefreshing || isLoading) return;
    setIsRefreshing(true);
    const minSpin = new Promise((r) => setTimeout(r, 450));
    try {
      await Promise.all([dispatch(fetchBanners()).unwrap(), minSpin]);
      toast.success("Banners refreshed", toastStyle);
    } catch {
      await minSpin;
      toast.error("Failed to refresh banners", toastStyle);
    } finally {
      setIsRefreshing(false);
    }
  };

  const addFilesToQueue = (fileList) => {
    const validFiles = Array.from(fileList || []).filter((file) =>
      file.type.startsWith("image/")
    );
    if (validFiles.length === 0) {
      toast.warning(
        "Please select valid image files (PNG, JPG, WebP).",
        toastStyle
      );
      return;
    }
    const next = validFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingItems((prev) => [...prev, ...next]);
  };

  const handleFileChange = (e) => {
    addFilesToQueue(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addFilesToQueue(e.dataTransfer?.files);
  };

  const removePendingItem = (idx) => {
    setPendingItems((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const clearPending = () => {
    pendingItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPendingItems([]);
  };

  const handleUpload = async (status = "published") => {
    if (pendingItems.length === 0) {
      toast.warning(
        "Please select at least one banner image to upload.",
        toastStyle
      );
      return;
    }
    setUploading(true);
    try {
      const res = await addBannerSetting({
        feature_images: pendingItems.map((p) => p.file),
        status,
      });
      if (res?.success) {
        clearPending();
      }
    } catch (error) {
      console.error("Error uploading banners:", error);
      toast.error("Failed to upload banner images", toastStyle);
    } finally {
      setUploading(false);
    }
  };

  const toggleSelectBanner = (key) => {
    if (!key) return;
    setSelectedPaths((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const allSelected =
    liveBanners.length > 0 && selectedPaths.length === liveBanners.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedPaths([]);
    } else {
      setSelectedPaths(liveBanners.map(getBannerKey).filter(Boolean));
    }
  };

  const handleToggleVisibility = async (keys, nextStatus) => {
    if (!Array.isArray(keys) || keys.length === 0 || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await updateBannerStatus(keys, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openSingleDeleteModal = (banner, index) => {
    setDeleteMode("single");
    setDeleteTarget({ banner, index });
    setShowDelete(true);
  };

  const openBulkDeleteModal = () => {
    if (selectedPaths.length === 0) return;
    setDeleteMode("bulk");
    setDeleteTarget(null);
    setShowDelete(true);
  };

  const handleDeleteClose = () => {
    if (deleteLoading) return;
    setShowDelete(false);
    setDeleteTarget(null);
  };

  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      if (deleteMode === "bulk") {
        await deleteMultipleBannerImages(selectedPaths);
        setSelectedPaths([]);
      } else {
        const targetPath = getBannerKey(deleteTarget?.banner);
        if (targetPath) {
          await deleteBannerSettingImage(targetPath);
        }
      }
    } catch (error) {
      console.error("Error deleting banner(s):", error);
      toast.error("Failed to delete banner(s)", toastStyle);
    } finally {
      setDeleteLoading(false);
      setShowDelete(false);
      setDeleteTarget(null);
    }
  };

  const publishedCount = liveBanners.filter(
    (b) => b?.status !== "hidden" && b?.isVisible !== false
  ).length;
  const hiddenCount = liveBanners.length - publishedCount;
  const showSkeleton = (isLoading || !lastFetched) && bannerDocs.length === 0;

  return (
    <>
      <Modal
        show={showDelete}
        onHide={handleDeleteClose}
        backdrop="static"
        keyboard={!deleteLoading}
        centered
        dialogClassName="admin_confirm_modal"
      >
        <Modal.Body className="confirm_modal_body">
          <div className="confirm_modal_icon">
            <LuAlertTriangle size={24} />
          </div>
          <h4 className="confirm_modal_title">
            {deleteMode === "bulk"
              ? `Delete ${selectedPaths.length} Selected ${
                  selectedPaths.length === 1 ? "Banner" : "Banners"
                }`
              : "Delete Banner"}
          </h4>
          <p className="confirm_modal_text">
            {deleteMode === "bulk" ? (
              <>
                Are you sure you want to permanently remove{" "}
                <strong>{selectedPaths.length} selected</strong>{" "}
                {selectedPaths.length === 1 ? "banner" : "banners"}? This will
                update the live site immediately.
              </>
            ) : (
              <>
                Are you sure you want to remove{" "}
                <strong>Banner #{(deleteTarget?.index ?? 0) + 1}</strong>? This
                will update the live site immediately.
              </>
            )}
          </p>
          <div className="confirm_modal_actions">
            <button
              type="button"
              className="btn_modal_cancel"
              onClick={handleDeleteClose}
              disabled={deleteLoading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn_modal_delete"
              onClick={confirmDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <div className="admin_banner_page">
        <PanelHead tittle="Banner Settings" />

        <div className="admin_form_card" style={{ marginTop: "18px" }}>
          <div className="admin_form_header">
            <div>
              <h3 className="admin_form_title">
                <FiImage style={{ marginRight: "8px", color: "#f3971b" }} />
                Hero Slider Banners
              </h3>
              <p className="admin_form_subtitle">
                Upload, hide, or publish promotional banners displayed in the
                homepage hero carousel.
              </p>
            </div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="admin_nav_count_badge">
                {showSkeleton ? "Loading..." : `${publishedCount} Live`}
              </span>
              {!showSkeleton && hiddenCount > 0 && (
                <span
                  className="admin_nav_count_badge"
                  style={{
                    background: "#f1f5f9",
                    color: "#475569",
                    borderColor: "#cbd5e1",
                  }}
                >
                  {hiddenCount} Hidden
                </span>
              )}
              <button
                type="button"
                className={`btn_table_refresh ${
                  isLoading || isRefreshing ? "spinning" : ""
                }`}
                onClick={handleRefresh}
                disabled={isLoading || isRefreshing}
                title="Refresh Banners"
              >
                <LuRefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Info Tip */}
          <div className="banner_tip_box">
            <FiInfo size={16} color="#d97706" className="flex-shrink-0" />
            <span>
              <strong>Recommended Size:</strong> <strong>1920 × 600 px</strong>{" "}
              (or 16:9 widescreen) in JPG, PNG, or WebP for crisp desktop and
              mobile display.
            </span>
          </div>

          <Form
            onSubmit={(e) => {
              e.preventDefault();
              handleUpload("published");
            }}
          >
            {/* Drag & Drop Upload Zone */}
            <div
              className={`banner_dropzone ${isDragging ? "is_dragging" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="banner_dropzone_icon">
                <MdOutlineCloudUpload size={32} />
              </div>
              <p className="banner_dropzone_title">
                Drag &amp; drop banner images here, or{" "}
                <span>click to browse</span>
              </p>
              <span className="banner_dropzone_hint">
                Supports multiple high-resolution PNG, JPG, or WebP files
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
            </div>

            {/* Pending Upload Queue (Separated from Live Banners) */}
            {pendingItems.length > 0 && (
              <div className="banner_pending_section">
                <div className="banner_pending_header">
                  <div>
                    <h5>
                      Pending Upload ({pendingItems.length}{" "}
                      {pendingItems.length === 1 ? "image" : "images"})
                    </h5>
                    <p>
                      Upload as Hidden (draft) or publish directly to the live
                      slider.
                    </p>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      className="btn_modal_cancel"
                      style={{
                        flex: "0 0 auto",
                        padding: "0 14px",
                        height: "38px",
                      }}
                      onClick={clearPending}
                      disabled={uploading}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      className="banner_draft_btn"
                      onClick={() => handleUpload("hidden")}
                      disabled={uploading}
                    >
                      <FiEyeOff size={14} />
                      <span>{uploading ? "Uploading..." : "Save as Hidden"}</span>
                    </button>
                    <button
                      type="submit"
                      className="nav_submit_btn"
                      style={{
                        flex: "0 0 auto",
                        padding: "0 18px",
                        height: "38px",
                      }}
                      disabled={uploading}
                    >
                      <FiUploadCloud size={15} style={{ marginRight: "6px" }} />
                      {uploading ? "Uploading..." : "Upload & Publish"}
                    </button>
                  </div>
                </div>

                <div className="banner_pending_grid">
                  {pendingItems.map((item, idx) => (
                    <div className="banner_pending_card" key={item.previewUrl}>
                      <img
                        src={item.previewUrl}
                        alt={`Pending banner ${idx + 1}`}
                      />
                      <span className="banner_pending_badge">Pending</span>
                      <button
                        type="button"
                        className="banner_pending_remove"
                        onClick={() => removePendingItem(idx)}
                        title="Remove from queue"
                      >
                        <FiX size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current Banners Grid + Bulk Selection Toolbar */}
            <div className="banner_live_section">
              <div className="banner_section_title_row">
                <div>
                  <h4>Current Banners</h4>
                  <span>
                    Select multiple banners to bulk delete, hide, or publish.
                  </span>
                </div>

                {!showSkeleton && liveBanners.length > 0 && (
                  <div className="banner_bulk_bar">
                    <button
                      type="button"
                      className="banner_select_all_btn"
                      onClick={toggleSelectAll}
                    >
                      <span
                        className={`banner_check_box ${
                          allSelected ? "checked" : ""
                        }`}
                      >
                        {allSelected && <FiCheck size={11} />}
                      </span>
                      <span>
                        {allSelected ? "Deselect All" : "Select All"}
                      </span>
                    </button>

                    {selectedPaths.length > 0 && (
                      <>
                        <button
                          type="button"
                          className="banner_bulk_action_btn publish"
                          onClick={() =>
                            handleToggleVisibility(selectedPaths, "published")
                          }
                          disabled={updatingStatus}
                        >
                          <FiEye size={13} />
                          <span>Publish ({selectedPaths.length})</span>
                        </button>
                        <button
                          type="button"
                          className="banner_bulk_action_btn hide"
                          onClick={() =>
                            handleToggleVisibility(selectedPaths, "hidden")
                          }
                          disabled={updatingStatus}
                        >
                          <FiEyeOff size={13} />
                          <span>Hide ({selectedPaths.length})</span>
                        </button>
                        <button
                          type="button"
                          className="banner_bulk_action_btn delete"
                          onClick={openBulkDeleteModal}
                        >
                          <FiTrash2 size={13} />
                          <span>Delete ({selectedPaths.length})</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {showSkeleton ? (
                <div className="banner_live_grid">
                  {[1, 2, 3].map((sk) => (
                    <SkeletonLoader
                      key={`banner-sk-${sk}`}
                      height={190}
                      borderRadius={12}
                    />
                  ))}
                </div>
              ) : liveBanners.length === 0 ? (
                <NotFound
                  icon={LuImage}
                  title="No Banners Uploaded"
                  description="Drag & drop promotional banners above to display them in the homepage hero slider."
                />
              ) : (
                <div className="banner_live_grid">
                  {liveBanners.map((banner, index) => {
                    const key = getBannerKey(banner);
                    const isSelected = selectedPaths.includes(key);
                    const isVisible =
                      banner?.status !== "hidden" &&
                      banner?.isVisible !== false;

                    return (
                      <div
                        className={`banner_live_card ${
                          isSelected ? "is_selected" : ""
                        } ${!isVisible ? "is_hidden_banner" : ""}`}
                        key={key || index}
                      >
                        <div className="banner_live_preview">
                          <img
                            src={banner?.url}
                            alt={`Banner ${index + 1}`}
                            loading="lazy"
                          />
                          <span className="banner_order_badge">
                            #{index + 1}
                          </span>
                          <button
                            type="button"
                            className={`banner_select_check ${
                              isSelected ? "checked" : ""
                            }`}
                            onClick={() => toggleSelectBanner(key)}
                            aria-label={`Select banner ${index + 1}`}
                          >
                            {isSelected && <FiCheck size={12} />}
                          </button>
                        </div>

                        <div className="banner_live_footer">
                          <span
                            className={`nav_status_dot ${
                              isVisible ? "visible" : "hidden"
                            }`}
                          >
                            {isVisible ? "Live" : "Hidden"}
                          </span>

                          <div className="d-flex align-items-center gap-2">
                            <button
                              type="button"
                              className="banner_vis_btn"
                              onClick={() =>
                                handleToggleVisibility(
                                  [key],
                                  isVisible ? "hidden" : "published"
                                )
                              }
                              disabled={updatingStatus}
                              title={
                                isVisible
                                  ? "Hide from storefront"
                                  : "Publish to storefront"
                              }
                            >
                              {isVisible ? (
                                <>
                                  <FiEyeOff size={13} />
                                  <span>Hide</span>
                                </>
                              ) : (
                                <>
                                  <FiEye size={13} />
                                  <span>Publish</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              className="banner_delete_icon_btn"
                              onClick={() =>
                                openSingleDeleteModal(banner, index)
                              }
                              title="Delete Banner"
                            >
                              <FiTrash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Form>
        </div>
      </div>
    </>
  );
};

export default FrontBannerSetting;
