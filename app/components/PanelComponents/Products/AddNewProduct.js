"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import PanelHead from "../../PanelHead/PanelHead";
import { Col, Form, Row } from "react-bootstrap";
import InputFormControl from "../../InputFormControl/InputFormControl";
import { FaPlus, FaRegTrashCan, FaTrashCan } from "react-icons/fa6";
import { RxCross2 } from "react-icons/rx";
import { MdOutlineCloudUpload } from "react-icons/md";
import {
  FiShoppingBag,
  FiFileText,
  FiDollarSign,
  FiLayers,
  FiList,
  FiImage,
  FiTag,
  FiArrowLeft,
  FiCheck,
  FiSearch,
  FiDownload,
} from "react-icons/fi";
import {
  addProduct,
  ensureCategoryExists,
  getCategoryCollections,
  getProducts,
  getSubscription,
  updateProduct,
} from "@/app/database/firebaseConfig";
import Dropdown from "../../Dropdown/Dropdown";
import { productType, toastStyle } from "@/app/_method/utils";
import Button from "../../Button/Button";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import axios from "axios";
import { useAppDispatch } from "@/src/store/hooks";
import { fetchProducts } from "@/src/store/slices/productSlice";
import { invalidateDashboardCache } from "@/src/store/slices/dashboardSlice";
import Link from "next/link";

const AddNewProduct = ({ data }) => {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    product_title: "",
    product_description: "",
    product_short_description: "",
    product_price: "",
    product_original_price: "",
    discount_percentage: "",
    product_url: "",
    category: "",
    product_type: "",
    product_number_sin: "",
    specifications: [],
    about_items: [],
    tags: [],
  });
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [tagInput, setTagInput] = useState("");
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [removedImagesPaths, setRemovedImagesPaths] = useState([]);
  const [categoryItems, setCategoryItems] = useState([]);
  const [subscriptions, setSubscription] = useState([]);
  const [categoryType, setCategoryType] = useState("");
  const [productItems, setProductItems] = useState([]);
  const [updateStatus, setUpdateStatus] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [amazonQuery, setAmazonQuery] = useState("");
  const [amazonLoading, setAmazonLoading] = useState(false);
  const [amazonResults, setAmazonResults] = useState([]);
  const [importingAsin, setImportingAsin] = useState("");

  const predefinedLabels = [
    "Brand",
    "Model Name",
    "Color",
    "Screen Size",
    "Connectivity",
    "Optical Zoom",
    "Supported File Format",
    "Photo Sensor Technology",
    "Compatible Mountings",
    "Image Stabilization",
  ];

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "product_price" || name === "product_original_price") {
        const current = parseFloat(next.product_price);
        const original = parseFloat(next.product_original_price);
        next.discount_percentage =
          Number.isFinite(current) &&
          Number.isFinite(original) &&
          original > current &&
          current > 0
            ? String(Math.round(((original - current) / original) * 100))
            : "";
      }
      return next;
    });
  };

  const handleOnChange = (type, index, e) => {
    const { name, value } = e.target;

    if (type === "specifications") {
      const updatedSpecifications = [...form.specifications];
      updatedSpecifications[index][name] = value;
      setForm((prev) => ({
        ...prev,
        specifications: updatedSpecifications,
      }));
    } else if (type === "about_items") {
      const updatedAboutItems = [...form.about_items];
      updatedAboutItems[index] = value;
      setForm((prev) => ({
        ...prev,
        about_items: updatedAboutItems,
      }));
    }
  };

  // Initial data load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, subsRes, prodsRes] = await Promise.all([
          getCategoryCollections(),
          getSubscription(),
          getProducts(),
        ]);
        setCategoryItems(categoriesRes || []);
        setSubscription(subsRes || []);
        setProductItems(prodsRes || []);
      } catch (err) {
        console.error("Error loading product dependencies:", err);
      }
    };
    fetchData();
  }, []);

  // Hydrate edit product
  useEffect(() => {
    if (!data?.id || productItems.length === 0) return;

    const currentProd = productItems.find((p) => p.id === data.id);
    if (currentProd) {
      setForm({
        product_title: currentProd.product_title || "",
        product_description: currentProd.product_description || "",
        product_short_description: currentProd.product_short_description || "",
        product_price: currentProd.product_price || "",
        product_original_price: currentProd.product_original_price || "",
        discount_percentage: currentProd.discount_percentage || "",
        product_url: currentProd.product_url || "",
        category: currentProd.category || "",
        product_type: currentProd.product_type || "",
        product_number_sin: currentProd.product_number_sin || "",
        specifications: currentProd.specifications || [],
        about_items: currentProd.about_items || [],
        tags: currentProd.tags || [],
      });
      setCategoryType(currentProd.categoryType || "");
      setUploadedFiles(currentProd.imageUrls || []);
      setUploadedImages(currentProd.imageUrls || []);
      setUpdateStatus(true);
    }
  }, [productItems, data?.id]);

  // Tag management
  const handleTagInputKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const addTag = () => {
    const trimmed = tagInput.trim().replace(/^,+|,+$/g, "");
    if (trimmed && !form.tags.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        tags: [...prev.tags, trimmed],
      }));
      setTagInput("");
    }
  };

  const removeTag = (index) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  // Specifications management
  const addSpecification = (predefinedLabel = "") => {
    setForm((prev) => ({
      ...prev,
      specifications: [
        ...prev.specifications,
        { label: typeof predefinedLabel === "string" ? predefinedLabel : "", value: "" },
      ],
    }));
  };

  const removeSpecification = (index) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  // About items management
  const addAboutItem = () => {
    setForm((prev) => ({
      ...prev,
      about_items: [...prev.about_items, ""],
    }));
  };

  const removeAboutItem = (index) => {
    setForm((prev) => ({
      ...prev,
      about_items: prev.about_items.filter((_, i) => i !== index),
    }));
  };

  // File uploads
  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setUploadedFiles((prev) => [...prev, ...files]);
      const newImages = files.map((file) => URL.createObjectURL(file));
      setUploadedImages((prev) => [...prev, ...newImages]);
    }
    e.target.value = "";
  };

  const removeImage = (index) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));

    const removedFile = uploadedFiles[index];
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));

    if (removedFile && typeof removedFile === "string") {
      setRemovedImagesPaths((prev) => [...prev, removedFile]);
    } else if (removedFile && removedFile.path) {
      setRemovedImagesPaths((prev) => [...prev, removedFile.path]);
    }
  };

  // Amazon import helpers
  const applyImportedProduct = async (imported) => {
    const firstImg = imported?.imageUrls?.[0] || "";
    let matchedCat = null;

    if (imported?.categoryName) {
      matchedCat = await ensureCategoryExists(imported.categoryName, firstImg);
      if (matchedCat) {
        setCategoryItems((prev) => {
          const exists = prev.some(
            (c) =>
              c?.category_name?.toLowerCase() ===
              matchedCat.category_name.toLowerCase()
          );
          return exists ? prev : [...prev, matchedCat];
        });
      }
    }

    setForm((prev) => ({
      ...prev,
      product_title: imported.product_title || prev.product_title,
      product_price: imported.product_price || prev.product_price,
      product_original_price:
        imported.product_original_price || prev.product_original_price,
      discount_percentage:
        imported.discount_percentage || prev.discount_percentage,
      product_number_sin: imported.product_number_sin || prev.product_number_sin,
      product_url: imported.product_url || prev.product_url,
      product_short_description:
        imported.product_short_description || prev.product_short_description,
      product_description:
        imported.product_description || prev.product_description,
      about_items:
        imported.about_items?.length > 0
          ? imported.about_items
          : prev.about_items,
      specifications:
        imported.specifications?.length > 0
          ? imported.specifications
          : prev.specifications,
      tags: imported.tags?.length > 0 ? imported.tags : prev.tags,
      category: matchedCat?.category_name || prev.category,
      product_type: prev.product_type || productType?.[0]?.name || "",
    }));

    if (matchedCat?.category_slug) {
      setCategoryType(matchedCat.category_slug);
    }

    if (imported?.imageUrls?.length > 0) {
      setUploadedFiles(imported.imageUrls);
      setUploadedImages(imported.imageUrls);
    }

    setAmazonResults([]);
    toast.success("Amazon product details imported! Review and publish.", toastStyle);
  };

  const handleImportByAsin = async (asinOrUrl) => {
    setImportingAsin(asinOrUrl);
    try {
      const response = await fetch(
        `/api/amazon/product?asin=${encodeURIComponent(asinOrUrl)}`
      );
      const resData = await response.json();
      if (!response.ok || !resData?.success) {
        toast.error(
          resData?.error || "Could not fetch product from Amazon.",
          toastStyle
        );
        return;
      }
      await applyImportedProduct(resData.product);
    } catch (error) {
      console.error("Amazon import error:", error);
      toast.error("Failed to import Amazon product.", toastStyle);
    } finally {
      setImportingAsin("");
    }
  };

  const handleAmazonLookup = async () => {
    const q = amazonQuery.trim();
    if (!q) {
      toast.error("Enter an Amazon ASIN, URL, or search keyword.", toastStyle);
      return;
    }

    const isAsinOrUrl =
      /^[A-Z0-9]{10}$/i.test(q) ||
      /(?:\/dp\/|\/gp\/product\/|\/ASIN\/|asin=)([A-Z0-9]{10})/i.test(q);

    if (isAsinOrUrl) {
      setAmazonLoading(true);
      await handleImportByAsin(q);
      setAmazonLoading(false);
      return;
    }

    setAmazonLoading(true);
    try {
      const response = await fetch(
        `/api/amazon/search?q=${encodeURIComponent(q)}`
      );
      const resData = await response.json();
      if (!response.ok || !resData?.success) {
        toast.error(
          resData?.error || "Failed to search Amazon products.",
          toastStyle
        );
        return;
      }
      setAmazonResults(resData.results || []);
      if ((resData.results || []).length === 0) {
        toast.info("No matching Amazon products found.", toastStyle);
      }
    } catch (error) {
      console.error("Amazon search error:", error);
      toast.error("Failed to search Amazon products.", toastStyle);
    } finally {
      setAmazonLoading(false);
    }
  };

  // Form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.product_title ||
      !form.product_description ||
      !form.product_short_description ||
      !form.product_price ||
      !form.product_url ||
      !form.category ||
      !form.product_type ||
      !form.product_number_sin ||
      uploadedFiles.length === 0
    ) {
      toast.error("Please fill all required product fields and upload images.", toastStyle);
      return;
    }

    const productData = {
      ...form,
      categoryType: categoryType,
    };

    if (updateStatus) {
      setLoadingUpdate(true);
      try {
        await updateProduct(
          data?.id,
          productData,
          uploadedFiles,
          removedImagesPaths
        );
        dispatch(fetchProducts());
        dispatch(invalidateDashboardCache());
        router.push("/panel/products");
      } catch (error) {
        console.error("Error updating product:", error);
        toast.error("Failed to update product", toastStyle);
      } finally {
        setLoadingUpdate(false);
      }
    } else {
      setLoading(true);
      try {
        const result = await addProduct({
          product_title: form.product_title,
          product_description: form.product_description,
          product_short_description: form.product_short_description,
          product_price: form.product_price,
          product_original_price: form.product_original_price,
          discount_percentage: form.discount_percentage,
          product_url: form.product_url,
          category: form.category,
          product_type: form.product_type,
          feature_images: uploadedFiles,
          product_number_sin: form.product_number_sin,
          specifications: form.specifications,
          about_items: form.about_items,
          tags: form.tags,
          categoryType: categoryType,
        });

        if (result?.success) {
          // Send product email to subscribers
          const emailsToSend = subscriptions
            .map((val) => val?.email)
            .filter(Boolean);

          if (emailsToSend.length > 0) {
            try {
              await axios.post("/api/send-product-email", {
                emails: emailsToSend,
                productTitle: form.product_title,
                productDescription: form.product_description,
              });
            } catch (err) {
              console.error("Failed to send email to subscribers:", err);
            }
          }

          dispatch(fetchProducts());
          dispatch(invalidateDashboardCache());
          router.push("/panel/products");
        }
      } catch (error) {
        console.error("Error submitting product:", error);
        toast.error("Failed to publish product", toastStyle);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div>
      <PanelHead
        tittle={updateStatus ? "Edit Product" : "Add New Product"}
        btnLinkTitle="Back to Products"
        btnLink="/panel/products"
      />

      {!updateStatus && (
        <div className="admin_form_card mb-4" style={{ marginTop: "18px" }}>
          <div className="admin_form_header">
            <div>
              <h3 className="admin_form_title">
                <FiDownload style={{ marginRight: "8px", color: "#f3971b" }} />
                Import from Amazon (ASIN / URL / Keyword)
              </h3>
              <p className="admin_form_subtitle">
                Auto-fill title, price, images, bullet points, specifications,
                category &amp; your affiliate link
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "16px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              className="admin_filter_input"
              style={{ flex: "1 1 280px" }}
              placeholder="Paste Amazon ASIN (e.g. B09JZT6YSS), Amazon URL, or search keyword..."
              value={amazonQuery}
              onChange={(e) => setAmazonQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAmazonLookup();
                }
              }}
            />
            <button
              type="button"
              className="admin_small_add_btn"
              onClick={handleAmazonLookup}
              disabled={amazonLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 18px",
                whiteSpace: "nowrap",
              }}
            >
              <FiSearch size={15} />
              {amazonLoading ? "Fetching..." : "Fetch / Search"}
            </button>
          </div>

          {amazonResults.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: "12px",
                marginTop: "16px",
              }}
            >
              {amazonResults.map((item) => (
                <div
                  key={item.asin}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "12px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "10px",
                    background: "#f8fafc",
                  }}
                >
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          width: "54px",
                          height: "54px",
                          objectFit: "contain",
                          borderRadius: "6px",
                          background: "#ffffff",
                          padding: "4px",
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#0f172a",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.title}
                      </p>
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#d97706",
                          fontWeight: 600,
                        }}
                      >
                        {item.formattedPrice || (item.price ? `$${item.price}` : item.asin)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="admin_small_add_btn"
                    disabled={importingAsin === item.asin}
                    onClick={() => handleImportByAsin(item.asin)}
                    style={{ width: "100%", padding: "7px 12px", fontSize: "12.5px" }}
                  >
                    {importingAsin === item.asin ? "Importing..." : "Import Product"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Form onSubmit={handleSubmit} style={{ marginTop: "18px" }}>
        <Row className="g-4">
          {/* Left Column: Core Info & Highlights */}
          <Col lg={7}>
            {/* Card 1: Basic Information */}
            <div className="admin_form_card mb-4">
              <div className="admin_form_header">
                <div>
                  <h3 className="admin_form_title">
                    <FiShoppingBag style={{ marginRight: "8px", color: "#f3971b" }} />
                    Basic Information
                  </h3>
                  <p className="admin_form_subtitle">
                    Title, affiliate link, pricing and overview details
                  </p>
                </div>
              </div>

              <div style={{ marginTop: "20px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <InputFormControl
                    required={true}
                    label="Product Title *"
                    type="text"
                    name="product_title"
                    placeholder="e.g. Sony Alpha 7 IV Full-frame Mirrorless Camera"
                    onChange={handleFormChange}
                    value={form.product_title}
                  />
                </div>

                <Row>
                  <Col md={4} style={{ marginBottom: "16px" }}>
                    <InputFormControl
                      required={true}
                      label="Price (USD) *"
                      type="number"
                      name="product_price"
                      placeholder="e.g. 79.99"
                      onChange={handleFormChange}
                      value={form.product_price}
                    />
                  </Col>
                  <Col md={4} style={{ marginBottom: "16px" }}>
                    <InputFormControl
                      required={false}
                      label={
                        form.discount_percentage
                          ? `List Price (-${form.discount_percentage}%)`
                          : "List / Original Price (USD)"
                      }
                      type="number"
                      name="product_original_price"
                      placeholder="e.g. 99.99"
                      onChange={handleFormChange}
                      value={form.product_original_price}
                    />
                  </Col>
                  <Col md={4} style={{ marginBottom: "16px" }}>
                    <InputFormControl
                      required={true}
                      label="Product ASIN / SKU *"
                      type="text"
                      name="product_number_sin"
                      placeholder="e.g. B09JZT6YSS"
                      onChange={handleFormChange}
                      value={form.product_number_sin}
                    />
                  </Col>
                </Row>

                <div style={{ marginBottom: "16px" }}>
                  <InputFormControl
                    required={true}
                    label="Affiliate Product URL *"
                    type="text"
                    name="product_url"
                    placeholder="https://www.amazon.com/dp/..."
                    onChange={handleFormChange}
                    value={form.product_url}
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <InputFormControl
                    required={true}
                    label="Short Summary Description *"
                    as="textarea"
                    rows={3}
                    name="product_short_description"
                    placeholder="Brief 2-3 line summary displayed in cards and search listings..."
                    onChange={handleFormChange}
                    value={form.product_short_description}
                  />
                </div>

                <div>
                  <InputFormControl
                    required={true}
                    label="Full Product Overview *"
                    as="textarea"
                    rows={6}
                    name="product_description"
                    placeholder="Complete detailed description of the product features, build, and usage..."
                    onChange={handleFormChange}
                    value={form.product_description}
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Bullet Highlights & Specifications */}
            <div className="admin_form_card mb-4">
              <div className="admin_form_header">
                <div>
                  <h3 className="admin_form_title">
                    <FiList style={{ marginRight: "8px", color: "#f3971b" }} />
                    Bullet Highlights &amp; Specifications
                  </h3>
                  <p className="admin_form_subtitle">
                    Add bullet points (&ldquo;About this item&rdquo;) and key-value specs
                  </p>
                </div>
              </div>

              {/* About Items */}
              <div style={{ marginTop: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>
                    About This Item (Bullet Points)
                  </span>
                  <button
                    type="button"
                    onClick={addAboutItem}
                    className="admin_small_add_btn"
                  >
                    <FaPlus size={12} /> Add Point
                  </button>
                </div>

                {form.about_items.map((about, index) => (
                  <div key={index} className="admin_dynamic_item_row">
                    <span className="admin_bullet_dot">•</span>
                    <input
                      type="text"
                      className="admin_filter_input"
                      placeholder={`Bullet point ${index + 1}...`}
                      value={about}
                      onChange={(e) => handleOnChange("about_items", index, e)}
                    />
                    <button
                      type="button"
                      className="admin_row_delete_btn"
                      onClick={() => removeAboutItem(index)}
                      title="Delete bullet"
                    >
                      <FaRegTrashCan size={14} />
                    </button>
                  </div>
                ))}

                {form.about_items.length === 0 && (
                  <div className="admin_empty_hint">
                    No bullet points added yet. Click &ldquo;+ Add Point&rdquo; to add Amazon-style highlights.
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div style={{ marginTop: "28px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>
                    Product Specifications
                  </span>
                  <button
                    type="button"
                    onClick={() => addSpecification()}
                    className="admin_small_add_btn"
                  >
                    <FaPlus size={12} /> Add Custom Spec
                  </button>
                </div>

                {/* Predefined Chips */}
                <div className="admin_chips_wrapper">
                  <span style={{ fontSize: "12px", color: "#64748b" }}>Quick add:</span>
                  {predefinedLabels.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      className="admin_chip_btn"
                      onClick={() => addSpecification(lbl)}
                    >
                      + {lbl}
                    </button>
                  ))}
                </div>

                {form.specifications.map((spec, index) => (
                  <div key={index} className="admin_spec_row">
                    <input
                      type="text"
                      name="label"
                      className="admin_filter_input"
                      style={{ flex: "1" }}
                      placeholder="Spec Label (e.g. Brand)"
                      value={spec.label}
                      onChange={(e) => handleOnChange("specifications", index, e)}
                    />
                    <input
                      type="text"
                      name="value"
                      className="admin_filter_input"
                      style={{ flex: "1.5" }}
                      placeholder="Spec Value (e.g. Sony)"
                      value={spec.value}
                      onChange={(e) => handleOnChange("specifications", index, e)}
                    />
                    <button
                      type="button"
                      className="admin_row_delete_btn"
                      onClick={() => removeSpecification(index)}
                      title="Delete spec"
                    >
                      <FaRegTrashCan size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Col>

          {/* Right Column: Classification, Images & Tags */}
          <Col lg={5}>
            {/* Card 3: Classification */}
            <div className="admin_form_card mb-4">
              <div className="admin_form_header">
                <div>
                  <h3 className="admin_form_title">
                    <FiLayers style={{ marginRight: "8px", color: "#f3971b" }} />
                    Category &amp; Type
                  </h3>
                  <p className="admin_form_subtitle">
                    Assign catalog categorization
                  </p>
                </div>
              </div>

              <div style={{ marginTop: "20px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <Dropdown
                    label="Product Category *"
                    searchable={true}
                    searchPlaceholder="Search categories..."
                    selectedValue={form.category}
                    setSelectedValue={(selectedCategory) => {
                      setCategoryType(selectedCategory?.category_slug || "");
                      setForm((prev) => ({
                        ...prev,
                        category: selectedCategory?.category_name,
                      }));
                    }}
                    data={categoryItems}
                    searchKey="category_name"
                    displayKey="category_name"
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <Dropdown
                    label="Product Type *"
                    searchable={false}
                    searchPlaceholder="Select product type"
                    selectedValue={form.product_type}
                    setSelectedValue={(selectedType) => {
                      setForm((prev) => ({
                        ...prev,
                        product_type: selectedType?.name,
                      }));
                    }}
                    data={productType}
                    searchKey="name"
                    displayKey="name"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="input-label form-label" style={{ fontWeight: "600", fontSize: "14px" }}>
                    Search Tags
                  </label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      className="admin_filter_input"
                      placeholder="Type tag and press Enter..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagInputKeyDown}
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="admin_small_add_btn"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      Add
                    </button>
                  </div>

                  {form.tags?.length > 0 && (
                    <div className="admin_tags_cloud" style={{ marginTop: "12px" }}>
                      {form.tags.map((tag, index) => (
                        <span key={index} className="admin_tag_badge">
                          #{tag}
                          <button
                            type="button"
                            onClick={() => removeTag(index)}
                            className="admin_tag_remove"
                          >
                            <RxCross2 size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 4: Images */}
            <div className="admin_form_card mb-4">
              <div className="admin_form_header">
                <div>
                  <h3 className="admin_form_title">
                    <FiImage style={{ marginRight: "8px", color: "#f3971b" }} />
                    Product Images *
                  </h3>
                  <p className="admin_form_subtitle">
                    Upload multi-angle high-resolution product photos
                  </p>
                </div>
                <span className="admin_nav_count_badge">
                  {uploadedImages.length} {uploadedImages.length === 1 ? "Image" : "Images"}
                </span>
              </div>

              <div style={{ marginTop: "20px" }}>
                <div
                  className="product_image_upload admin_dropzone"
                  onClick={handleFileUploadClick}
                >
                  <MdOutlineCloudUpload size={48} color="#f3971b" />
                  <p className="info" style={{ fontWeight: "600", color: "#0f172a", marginTop: "10px" }}>
                    Drop product images here, or browse
                  </p>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    Supports multi-image selection (JPG, PNG, WebP)
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </div>

                {uploadedImages && uploadedImages.length > 0 && (
                  <div className="admin_media_preview_grid" style={{ marginTop: "16px" }}>
                    {uploadedImages.map((image, index) => (
                      <div className="admin_media_thumb" key={index}>
                        <div
                          className="admin_media_thumb_img"
                          style={{
                            backgroundImage: `url(${image?.url ? image?.url : image})`,
                          }}
                        />
                        <button
                          type="button"
                          className="admin_media_thumb_remove"
                          onClick={() => removeImage(index)}
                          title="Remove image"
                        >
                          <FaTrashCan size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Actions Card */}
            <div className="admin_form_card">
              <div className="admin_form_actions_vertical">
                <Button
                  btnTitle={
                    updateStatus
                      ? "Update Product Changes"
                      : "Publish Product"
                  }
                  type="submit"
                  isLoading={loadingUpdate || loading}
                />
                <Link href="/panel/products" className="admin_cancel_btn_full">
                  Cancel &amp; Discard
                </Link>
              </div>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default AddNewProduct;
