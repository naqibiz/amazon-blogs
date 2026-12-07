"use client";
import React, { useEffect, useState, useMemo } from "react";
import PanelHead from "../../PanelHead/PanelHead";
import {
  deleteProduct,
  getProducts,
  getCategoryCollections,
  updateProductPriceOnly,
} from "@/app/database/firebaseConfig";
import DataTable from "../../DataTable/DataTable";
import NotFound from "../../NotFound/NotFound";
import PageLoader from "../../PageLoader/PageLoader";
import { useRouter } from "next/navigation";
import { Modal } from "react-bootstrap";
import Button from "../../Button/Button";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchProducts } from "@/src/store/slices/productSlice";
import { invalidateDashboardCache } from "@/src/store/slices/dashboardSlice";
import {
  FiSearch,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import Link from "next/link";

const ProductList = () => {
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((state) => state.products?.items || []);
  const [productItems, setProductItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loader, setLoader] = useState(false);
  const [loaderDelete, setLoaderDelete] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [dataId, setDataId] = useState("");
  const [productName, setProductName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [syncingId, setSyncingId] = useState("");
  const [showSyncAllModal, setShowSyncAllModal] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const router = useRouter();

  // Sync with Redux or fetch
  useEffect(() => {
    if (reduxProducts.length > 0) {
      setProductItems(reduxProducts);
    } else {
      loadProducts();
    }
  }, [reduxProducts]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const catList = await getCategoryCollections();
        setCategories(catList || []);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCats();
  }, []);

  const loadProducts = async () => {
    try {
      setLoader(true);
      const items = await getProducts();
      setProductItems(items || []);
      dispatch(fetchProducts());
    } catch (error) {
      console.error("Error fetching product items:", error);
      toast.error("Failed to load products", toastStyle);
    } finally {
      setLoader(false);
    }
  };

  const handleDeleteClose = () => {
    setShowDelete(false);
    setDataId("");
    setProductName("");
  };

  const handleUpdate = (id) => {
    router.push(`/panel/products/add-new-product?id=${id}`);
  };

  const handleDelete = (id) => {
    const selectedProduct = productItems.find((item) => item.id === id);
    setDataId(id);
    setProductName(selectedProduct?.product_title || "this product");
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    try {
      setLoaderDelete(true);
      await deleteProduct(dataId);
      setProductItems((prev) => prev.filter((item) => item.id !== dataId));
      dispatch(fetchProducts());
      dispatch(invalidateDashboardCache());
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product", toastStyle);
    } finally {
      setLoaderDelete(false);
      handleDeleteClose();
    }
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return productItems.filter((item) => {
      const title = (item.product_title || "").toLowerCase();
      const sin = (item.product_number_sin || "").toLowerCase();
      const cat = (item.category || "").toLowerCase();
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search || title.includes(search) || sin.includes(search) || cat.includes(search);

      const matchesCategory =
        selectedCategoryFilter === "ALL" ||
        item.category?.toLowerCase() === selectedCategoryFilter.toLowerCase();

      const matchesType =
        typeFilter === "ALL" ||
        (typeFilter === "POPULAR" && item.product_type === "Most Popular") ||
        (typeFilter === "STANDARD" && item.product_type !== "Most Popular");

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [productItems, searchTerm, selectedCategoryFilter, typeFilter]);

  const columns = [
    { key: "imageUrls", label: "Product Image" },
    { key: "product_title", label: "Product Name", width: "260px" },
    { key: "category", label: "Category" },
    { key: "product_price", label: "Price" },
    { key: "product_type", label: "Product Type" },
    { key: "createdAt", label: "Date" },
    { key: "action", label: "Action" },
  ];

  const amazonProducts = useMemo(() => {
    return productItems.filter((item) =>
      /^[A-Z0-9]{10}$/i.test(item?.product_number_sin || "")
    );
  }, [productItems]);

  const syncSingleProduct = async (item, silent = false) => {
    const asin = item?.product_number_sin;
    if (!asin) return { updated: false };

    setSyncingId(item.id);
    try {
      const response = await fetch(
        `/api/amazon/product?asin=${encodeURIComponent(asin)}`
      );
      const resData = await response.json();
      if (!response.ok || !resData?.success) {
        if (!silent) {
          toast.error(resData?.error || "Failed to sync Amazon price.", toastStyle);
        }
        return { updated: false };
      }

      const live = resData.product;
      const changed =
        String(live.product_price || "") !== String(item.product_price || "") ||
        String(live.product_original_price || "") !==
          String(item.product_original_price || "") ||
        String(live.discount_percentage || "") !==
          String(item.discount_percentage || "");

      await updateProductPriceOnly(item.id, {
        product_price: live.product_price || item.product_price,
        product_original_price: live.product_original_price || "",
        discount_percentage: live.discount_percentage || "",
      });

      setProductItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? {
                ...p,
                product_price: live.product_price || p.product_price,
                product_original_price: live.product_original_price || "",
                discount_percentage: live.discount_percentage || "",
                lastSyncedAt: new Date(),
              }
            : p
        )
      );

      if (!silent) {
        if (changed) {
          toast.success(
            `Updated ${item.product_title?.slice(0, 28)}... to $${live.product_price}`,
            toastStyle
          );
        } else {
          toast.info("Price is already up to date.", toastStyle);
        }
        dispatch(fetchProducts());
        dispatch(invalidateDashboardCache());
      }

      return { updated: changed };
    } catch (err) {
      console.error("Sync price error:", err);
      if (!silent) {
        toast.error("Failed to sync price from Amazon.", toastStyle);
      }
      return { updated: false };
    } finally {
      setSyncingId("");
    }
  };

  const handleSyncAll = async () => {
    if (amazonProducts.length === 0) {
      setShowSyncAllModal(false);
      return;
    }
    setSyncingAll(true);
    let updatedCount = 0;
    for (const item of amazonProducts) {
      const res = await syncSingleProduct(item, true);
      if (res.updated) updatedCount += 1;
    }
    dispatch(fetchProducts());
    dispatch(invalidateDashboardCache());
    setSyncingAll(false);
    setShowSyncAllModal(false);
    toast.success(
      `Synced ${amazonProducts.length} products (${updatedCount} price${
        updatedCount === 1 ? "" : "s"
      } updated).`,
      toastStyle
    );
  };

  const formattedProductList = filteredProducts.map((item) => {
    const isAmazon = /^[A-Z0-9]{10}$/i.test(item?.product_number_sin || "");
    const syncedTime = item?.lastSyncedAt
      ? new Date(item.lastSyncedAt).getTime()
      : 0;
    const isStale =
      isAmazon && (!syncedTime || Date.now() - syncedTime > 24 * 60 * 60 * 1000);

    return {
      ...item,
      product_price: (
        <div className="admin_price_cell">
          <span>{item.product_price ? `$${item.product_price}` : "N/A"}</span>
          {item.discount_percentage && (
            <span className="admin_discount_pill">
              -{item.discount_percentage}%
            </span>
          )}
          {isStale && (
            <span className="admin_stale_pill" title="Not synced in last 24h">
              Needs Check
            </span>
          )}
        </div>
      ),
      createdAt: item.createdAt
        ? new Date(item.createdAt).toLocaleDateString()
        : "N/A",
    };
  });

  return (
    <>
      <Modal
        show={showSyncAllModal}
        onHide={() => !syncingAll && setShowSyncAllModal(false)}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: "17px", fontWeight: "700", color: "#0f172a" }}>
            Sync All Amazon Prices
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
          This will check live prices for{" "}
          <strong style={{ color: "#0f172a" }}>
            {amazonProducts.length} Amazon product
            {amazonProducts.length === 1 ? "" : "s"}
          </strong>{" "}
          and use{" "}
          <strong style={{ color: "#d97706" }}>
            {amazonProducts.length} RapidAPI request
            {amazonProducts.length === 1 ? "" : "s"}
          </strong>
          . Continue?
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #f1f5f9" }}>
          <div className="modal_footer_buttons">
            <Button
              btnTitle="Cancel"
              disabled={syncingAll}
              onClick={() => setShowSyncAllModal(false)}
            />
            <Button
              btnTitle="Yes, Sync All"
              loadingText="Syncing..."
              onClick={handleSyncAll}
              isLoading={syncingAll}
            />
          </div>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showDelete}
        onHide={handleDeleteClose}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: "17px", fontWeight: "700", color: "#0f172a" }}>
            Delete Product
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
          Are you sure you want to delete product{" "}
          <strong style={{ color: "#0f172a" }}>&ldquo;{productName}&rdquo;</strong>?
          This will permanently remove the product and its images from the catalog.
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #f1f5f9" }}>
          <div className="modal_footer_buttons">
            <Button btnTitle="Cancel" onClick={handleDeleteClose} />
            <Button
              btnTitle="Yes, Delete"
              className="delete_button"
              onClick={confirmDelete}
              isLoading={loaderDelete}
            />
          </div>
        </Modal.Footer>
      </Modal>

      <div>
        <PanelHead
          tittle="Products"
          btnLinkTitle="Add New Product"
          btnLink="/panel/products/add-new-product"
        />

        <div className="admin_form_card" style={{ marginTop: "18px" }}>
          {/* Filter Bar */}
          <div className="admin_filter_toolbar">
            <div className="admin_filter_search">
              <FiSearch className="admin_filter_search_icon" />
              <input
                type="text"
                placeholder="Search products by title, ASIN/SIN, or tag..."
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
              {/* Category Filter Dropdown */}
              <select
                className="admin_filter_select"
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id || c.category_name} value={c.category_name}>
                    {c.category_name}
                  </option>
                ))}
              </select>

              {/* Type Filter Pills */}
              <div className="admin_filter_tabs">
                <button
                  type="button"
                  onClick={() => setTypeFilter("ALL")}
                  className={`admin_filter_tab ${typeFilter === "ALL" ? "active" : ""}`}
                >
                  All ({productItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTypeFilter("POPULAR")}
                  className={`admin_filter_tab ${typeFilter === "POPULAR" ? "active" : ""}`}
                >
                  Popular ({productItems.filter((p) => p.product_type === "Most Popular").length})
                </button>
              </div>

              {amazonProducts.length > 0 && (
                <button
                  type="button"
                  className="admin_sync_all_btn"
                  onClick={() => setShowSyncAllModal(true)}
                  disabled={syncingAll}
                >
                  <FiRefreshCw size={14} /> Sync All Prices ({amazonProducts.length})
                </button>
              )}

              <Link
                href="/panel/products/add-new-product"
                className="admin_quick_add_btn"
              >
                <FiPlus size={15} /> Add Product
              </Link>
            </div>
          </div>

          {/* Table */}
          <div className="data_table product_data_table" style={{ marginTop: "15px" }}>
            {loader ? (
              <PageLoader />
            ) : formattedProductList.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center" }}>
                <NotFound />
                {searchTerm && (
                  <p style={{ marginTop: "10px", fontSize: "14px", color: "#64748b" }}>
                    No products found matching &ldquo;{searchTerm}&rdquo;
                  </p>
                )}
              </div>
            ) : (
              <DataTable
                data={formattedProductList}
                columns={columns}
                rowsPerPage={10}
                onEdit={handleUpdate}
                onDelete={handleDelete}
                onSync={syncSingleProduct}
                syncingId={syncingId}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductList;
