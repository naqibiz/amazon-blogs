"use client";

import { toastStyle } from "@/app/_method/utils";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Col, Container, Row, Table } from "react-bootstrap";
import {
  FiCheck,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiExternalLink,
  FiHome,
  FiMaximize2,
  FiSmartphone,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import CategoryListings from "../CategoryListings/CategoryListings";
import QRCode from "qrcode.react";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchProducts } from "@/src/store/slices/productSlice";
import { getCategoryPath } from "@/utils/productUrl";

const SingleProductDetail = ({ data }) => {
  const dispatch = useAppDispatch();
  const {
    items: allProducts,
    isLoading: storeLoading,
    lastFetched,
  } = useAppSelector((state) => state.products);

  const [currentImage, setCurrentImage] = useState(null);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lensPos, setLensPos] = useState({ left: 25, top: 25 });
  const [isZooming, setIsZooming] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const topScrollRef = useRef(null);

  useEffect(() => {
    if ((data?.id || data?.asin) && !lastFetched && allProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [data?.id, data?.asin, lastFetched, allProducts.length, dispatch]);

  const ProductData = useMemo(() => {
    if (!Array.isArray(allProducts) || allProducts.length === 0) return null;
    return (
      allProducts.find((val) => {
        if (data?.asin) {
          const targetAsin = String(data.asin).trim().toLowerCase();
          const itemSin = String(val?.product_number_sin || "")
            .trim()
            .toLowerCase();
          return itemSin === targetAsin || val?.id === data.asin;
        }
        return val?.id === data?.id;
      }) || null
    );
  }, [allProducts, data?.asin, data?.id]);

  const activeCategoryType = ProductData?.categoryType || data?.type || "";

  const relatedProducts = useMemo(() => {
    if (!Array.isArray(allProducts)) return [];
    return allProducts
      .filter(
        (val) =>
          val?.categoryType === activeCategoryType &&
          val?.id !== ProductData?.id
      )
      .slice(0, 4);
  }, [allProducts, activeCategoryType, ProductData?.id]);

  const loading = (storeLoading || !lastFetched) && !ProductData;

  useEffect(() => {
    if (ProductData?.imageUrls?.length > 0) {
      setCurrentImage(ProductData.imageUrls[0].url);
    }
    setShowFullDesc(false);
    setLightboxOpen(false);
    if (topScrollRef.current) {
      topScrollRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [ProductData]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  const linkVal = ProductData?.product_url || "";
  const images = ProductData?.imageUrls || [];
  const activeImage = currentImage || images?.[0]?.url || "";

  const copyText = (text, label = "Link") => {
    if (!text) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success(`${label} copied to clipboard!`, toastStyle);
        if (label === "Affiliate link") {
          setCopiedLink(true);
          setTimeout(() => setCopiedLink(false), 2000);
        }
      })
      .catch(() => {
        toast.error("Failed to copy. Please try again.", toastStyle);
      });
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x: xPct, y: yPct });
    setLensPos({
      left: Math.max(0, Math.min(64, xPct - 18)),
      top: Math.max(0, Math.min(64, yPct - 18)),
    });
  };

  const stepLightboxImage = (dir) => {
    if (images.length <= 1) return;
    const idx = images.findIndex((img) => img.url === activeImage);
    const nextIdx = (idx + dir + images.length) % images.length;
    setCurrentImage(images[nextIdx].url);
  };

  const currentPrice = parseFloat(ProductData?.product_price);
  const originalPrice = parseFloat(ProductData?.product_original_price);
  const hasDiscount =
    Number.isFinite(currentPrice) &&
    Number.isFinite(originalPrice) &&
    originalPrice > currentPrice &&
    currentPrice > 0;
  const discountPercent = hasDiscount
    ? Number(ProductData?.discount_percentage) ||
      Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;
  const priceStr =
    ProductData?.product_price !== undefined &&
    ProductData?.product_price !== null
      ? String(ProductData.product_price)
      : "0";
  const [wholePart, decimalPart] = priceStr.split(".");
  const isLongDesc = (ProductData?.product_description?.length || 0) > 260;

  if (loading) {
    return (
      <div className="sp_page_wrapper" ref={topScrollRef}>
        <Container>
          <div className="sp_skeleton_grid">
            <Row className="g-4">
              <Col lg={4}>
                <SkeletonLoader height={380} borderRadius={14} />
              </Col>
              <Col lg={5}>
                <SkeletonLoader height={36} borderRadius={8} />
                <div style={{ marginTop: "14px" }}>
                  <SkeletonLoader height={130} borderRadius={10} />
                </div>
                <div style={{ marginTop: "14px" }}>
                  <SkeletonLoader height={210} borderRadius={10} />
                </div>
              </Col>
              <Col lg={3}>
                <SkeletonLoader height={340} borderRadius={14} />
              </Col>
            </Row>
          </div>
        </Container>
      </div>
    );
  }

  if (!ProductData) {
    return (
      <div className="sp_page_wrapper" ref={topScrollRef}>
        <Container>
          <div className="empty_category_state">
            <h4>Product not found</h4>
            <p>
              This product may have been removed or the link is unavailable.
            </p>
            <Link href="/products" className="empty_category_btn">
              Browse All Products
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="sp_page_wrapper" ref={topScrollRef}>
      <div className="sp_breadcrumb_bar">
        <Container>
          <nav className="sp_breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="sp_crumb_link">
              <FiHome size={13} />
              <span>Home</span>
            </Link>
            <FiChevronRight size={13} className="sp_crumb_sep" />
            {ProductData?.category ? (
              <>
                <Link
                  href={getCategoryPath(ProductData?.categoryType)}
                  className="sp_crumb_link"
                >
                  <span>{ProductData.category}</span>
                </Link>
                <FiChevronRight size={13} className="sp_crumb_sep" />
              </>
            ) : null}
            <span className="sp_crumb_current">
              {ProductData?.product_title}
            </span>
          </nav>
        </Container>
      </div>

      <Container>
        <div className="sp_main_section">
          <Row className="g-4 align-items-start">
            {/* Left: Compact Sticky Gallery + Amazon Side Zoom */}
            <Col lg={4}>
              <div className="sp_gallery_sticky">
                <div className="sp_gallery_layout">
                  {images.length > 1 && (
                    <div className="sp_thumb_rail">
                      {images.map((val, index) => (
                        <button
                          type="button"
                          key={val?.url || index}
                          className={`sp_thumb_btn ${
                            activeImage === val.url ? "selected" : ""
                          }`}
                          onMouseEnter={() => setCurrentImage(val.url)}
                          onClick={() => setCurrentImage(val.url)}
                          aria-label={`View image ${index + 1}`}
                        >
                          <img src={val?.url} alt="" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="sp_stage_wrap">
                    <div
                      className="sp_main_image_stage"
                      onMouseMove={handleMouseMove}
                      onMouseEnter={() => setIsZooming(true)}
                      onMouseLeave={() => setIsZooming(false)}
                      onClick={() => setLightboxOpen(true)}
                    >
                      {ProductData?.product_type === "Most Popular" && (
                        <span className="amazon_bestseller_ribbon">
                          Popular Pick
                        </span>
                      )}
                      <img
                        src={activeImage}
                        alt={ProductData?.product_title || "Product"}
                      />
                      {isZooming && activeImage && (
                        <span
                          className="sp_zoom_lens"
                          style={{
                            left: `${lensPos.left}%`,
                            top: `${lensPos.top}%`,
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      className="sp_zoom_hint_btn"
                      onClick={() => setLightboxOpen(true)}
                    >
                      <FiMaximize2 size={12} />
                      <span>Hover to zoom • Click to enlarge</span>
                    </button>

                    {isZooming && activeImage && (
                      <div
                        className="sp_zoom_flyout"
                        style={{
                          backgroundImage: `url(${activeImage})`,
                          backgroundPosition: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          backgroundSize: "220%",
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              </div>
            </Col>

            {/* Center: Product Details, About & Specs */}
            <Col lg={5}>
              <div className="sp_center_col">
                <div className="sp_meta_badges">
                  {ProductData?.category && (
                    <Link
                      href={getCategoryPath(ProductData?.categoryType)}
                      className="sp_cat_badge"
                    >
                      {ProductData.category}
                    </Link>
                  )}
                  {ProductData?.product_number_sin && (
                    <button
                      type="button"
                      className="sp_asin_badge"
                      onClick={() =>
                        copyText(ProductData.product_number_sin, "ASIN")
                      }
                      title="Copy ASIN"
                    >
                      <span>ASIN: {ProductData.product_number_sin}</span>
                      <FiCopy size={11} />
                    </button>
                  )}
                </div>

                <h1 className="sp_title">{ProductData?.product_title}</h1>

                {ProductData?.product_description && (
                  <div className="sp_section_card">
                    <h3 className="sp_section_heading">Overview</h3>
                    <p
                      className={`sp_description ${
                        isLongDesc && !showFullDesc ? "clamped" : ""
                      }`}
                    >
                      {ProductData.product_description}
                    </p>
                    {isLongDesc && (
                      <button
                        type="button"
                        className="sp_read_more_btn"
                        onClick={() => setShowFullDesc((prev) => !prev)}
                      >
                        {showFullDesc ? "Show less" : "Read more"}
                      </button>
                    )}
                  </div>
                )}

                {ProductData?.about_items?.length > 0 && (
                  <div className="sp_section_card">
                    <h3 className="sp_section_heading">About This Item</h3>
                    <ul className="sp_about_list">
                      {ProductData.about_items.map((val, i) => (
                        <li key={i}>
                          <FiCheckCircle size={15} className="sp_about_icon" />
                          <span>{val}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ProductData?.specifications?.length > 0 && (
                  <div className="sp_section_card">
                    <h3 className="sp_section_heading">
                      Technical Specifications
                    </h3>
                    <div className="sp_specs_table_wrap">
                      <Table striped responsive className="sp_specs_table">
                        <tbody>
                          {ProductData.specifications.map((val, i) => (
                            <tr key={i}>
                              <td>{val?.label}</td>
                              <td>{val?.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            </Col>

            {/* Right: Sticky Buy-Box */}
            <Col lg={3}>
              <aside className="sp_buy_box">
                <div className="sp_price_block">
                  <span className="sp_stock_badge">
                    <span className="sp_stock_dot" />
                    Available on Amazon
                  </span>
                  <div className="sp_price_top_row">
                    {discountPercent > 0 && (
                      <span className="product_discount_badge">
                        -{discountPercent}%
                      </span>
                    )}
                    <div className="sp_price_display">
                      <span className="sp_currency">$</span>
                      <span className="sp_whole">{wholePart}</span>
                      {decimalPart && (
                        <span className="sp_cents">{decimalPart}</span>
                      )}
                    </div>
                  </div>

                  {hasDiscount && (
                    <p className="sp_list_price">
                      List Price:{" "}
                      <del>${ProductData?.product_original_price}</del>
                    </p>
                  )}

                  <p className="single_product_price_note">
                    Price &amp; availability are subject to change on Amazon.
                  </p>
                </div>

                {linkVal && (
                  <div className="sp_cta_stack">
                    <a
                      href={linkVal}
                      target="_blank"
                      rel="noopener noreferrer nofollow sponsored"
                      className="sp_buy_amazon_btn"
                    >
                      <span>Buy on Amazon</span>
                      <FiExternalLink size={15} />
                    </a>

                    <div className="sp_copy_link_box">
                      <span className="sp_copy_box_label">Affiliate Link</span>
                      <div className="sp_copy_input_row">
                        <input type="text" value={linkVal} readOnly />
                        <button
                          type="button"
                          className={`sp_copy_btn ${
                            copiedLink ? "copied" : ""
                          }`}
                          onClick={() => copyText(linkVal, "Affiliate link")}
                        >
                          {copiedLink ? (
                            <>
                              <FiCheck size={13} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <FiCopy size={13} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {ProductData?.tags?.length > 0 && (
                  <div className="sp_tags_wrap">
                    {ProductData.tags.map((val, i) => (
                      <span className="sp_tag_pill" key={i}>
                        {val}
                      </span>
                    ))}
                  </div>
                )}

                {linkVal && (
                  <div className="sp_qr_card">
                    <div className="sp_qr_header">
                      <FiSmartphone size={14} />
                      <span>Scan to open on mobile</span>
                    </div>
                    <div className="sp_qr_frame">
                      <QRCode
                        value={linkVal}
                        size={128}
                        bgColor="#ffffff"
                        fgColor="#0f172a"
                        level="Q"
                        includeMargin={false}
                      />
                    </div>
                  </div>
                )}
              </aside>
            </Col>
          </Row>
        </div>
      </Container>

      {lightboxOpen && activeImage && (
        <div
          className="sp_lightbox_overlay"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="sp_lightbox_modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sp_lightbox_close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close image preview"
            >
              <FiX size={20} />
            </button>

            <div className="sp_lightbox_stage">
              {images.length > 1 && (
                <button
                  type="button"
                  className="sp_lightbox_nav prev"
                  onClick={() => stepLightboxImage(-1)}
                  aria-label="Previous image"
                >
                  <FiChevronLeft size={22} />
                </button>
              )}
              <img
                src={activeImage}
                alt={ProductData?.product_title || "Product preview"}
              />
              {images.length > 1 && (
                <button
                  type="button"
                  className="sp_lightbox_nav next"
                  onClick={() => stepLightboxImage(1)}
                  aria-label="Next image"
                >
                  <FiChevronRight size={22} />
                </button>
              )}
            </div>

            {images.length > 1 && (
              <div className="sp_lightbox_thumbs">
                {images.map((val, idx) => (
                  <button
                    type="button"
                    key={val?.url || idx}
                    className={`sp_thumb_btn ${
                      activeImage === val.url ? "selected" : ""
                    }`}
                    onClick={() => setCurrentImage(val.url)}
                  >
                    <img src={val?.url} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="category_product_listing">
        <CategoryListings />
      </div>

      {relatedProducts.length > 0 && (
        <div className="latest_product_listing">
          <Container>
            <div className="storefront_section_head">
              <h1>
                Related Products
                {ProductData?.category ? ` in ${ProductData.category}` : ""}
              </h1>
              <p className="storefront_section_sub">
                More curated finds you might like
              </p>
            </div>
            <Row className="g-4">
              {relatedProducts.map((val, i) => (
                <Col key={val?.id || i} xs={12} sm={6} md={4} lg={3}>
                  <ProductCategoryBox data={val} />
                </Col>
              ))}
            </Row>
          </Container>
        </div>
      )}
    </div>
  );
};

export default SingleProductDetail;
