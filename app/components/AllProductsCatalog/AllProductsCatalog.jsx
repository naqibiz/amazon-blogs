"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { FiSearch, FiX } from "react-icons/fi";
import { BsFillInfoCircleFill } from "react-icons/bs";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productSlice";
import { fetchCategories } from "@/store/slices/categorySlice";

const AllProductsCatalog = () => {
  const dispatch = useAppDispatch();
  const {
    items: allProducts,
    isLoading: productsLoading,
    lastFetched: productsLastFetched,
  } = useAppSelector((state) => state.products);
  const {
    items: categories,
    lastFetched: categoriesLastFetched,
  } = useAppSelector((state) => state.categories);

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sortParam = params.get("sort");
    if (
      sortParam &&
      ["newest", "price_asc", "price_desc", "discount_desc"].includes(sortParam)
    ) {
      setSortBy(sortParam);
    }
  }, []);

  useEffect(() => {
    if (!productsLastFetched && allProducts.length === 0) {
      dispatch(fetchProducts());
    }
    if (!categoriesLastFetched && categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [
    dispatch,
    productsLastFetched,
    allProducts.length,
    categoriesLastFetched,
    categories.length,
  ]);

  const loading =
    productsLoading || (!productsLastFetched && allProducts.length === 0);

  const categoryOptions = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => {
      if (cat?.category_slug && cat?.category_name) {
        map.set(cat.category_slug, {
          slug: cat.category_slug,
          name: cat.category_name,
        });
      }
    });
    allProducts.forEach((p) => {
      if (p?.categoryType && p?.category && !map.has(p.categoryType)) {
        map.set(p.categoryType, {
          slug: p.categoryType,
          name: p.category,
        });
      }
    });
    return Array.from(map.values());
  }, [categories, allProducts]);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "ALL" ||
        product?.categoryType === selectedCategory ||
        product?.category?.toLowerCase() === selectedCategory.toLowerCase();

      if (!matchesCategory) return false;
      if (!term) return true;

      const title = product?.product_title?.toLowerCase() || "";
      const sin = product?.product_number_sin?.toString().toLowerCase() || "";
      const cat = product?.category?.toLowerCase() || "";
      const tags = Array.isArray(product?.tags)
        ? product.tags.join(" ").toLowerCase()
        : "";

      return (
        title.includes(term) ||
        sin.includes(term) ||
        cat.includes(term) ||
        tags.includes(term)
      );
    });

    if (sortBy === "price_asc") {
      return [...list].sort(
        (a, b) =>
          (parseFloat(a?.product_price) || 0) -
          (parseFloat(b?.product_price) || 0)
      );
    }
    if (sortBy === "price_desc") {
      return [...list].sort(
        (a, b) =>
          (parseFloat(b?.product_price) || 0) -
          (parseFloat(a?.product_price) || 0)
      );
    }
    if (sortBy === "discount_desc") {
      return [...list].sort(
        (a, b) =>
          (Number(b?.discount_percentage) || 0) -
          (Number(a?.discount_percentage) || 0)
      );
    }
    return list;
  }, [allProducts, selectedCategory, searchTerm, sortBy]);

  return (
    <div className="latest_product_listing catalog_products_section">
      <Container>
        <div className="catalog_filter_toolbar">
          <div className="catalog_category_tabs_scroll" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "ALL"}
              className={`catalog_cat_tab ${
                selectedCategory === "ALL" ? "active" : ""
              }`}
              onClick={() => setSelectedCategory("ALL")}
            >
              All <span className="catalog_tab_count">{allProducts.length}</span>
            </button>
            {categoryOptions.map((cat) => {
              const count = allProducts.filter(
                (p) => p?.categoryType === cat.slug
              ).length;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.slug}
                  className={`catalog_cat_tab ${
                    selectedCategory === cat.slug ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat.slug)}
                >
                  {cat.name}{" "}
                  <span className="catalog_tab_count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="catalog_controls_row">
            <span className="catalog_result_count">
              Showing <strong>{filteredProducts.length}</strong> product
              {filteredProducts.length === 1 ? "" : "s"}
            </span>

            <div className="catalog_controls_right">
              <div className="catalog_search_box">
                <FiSearch size={16} className="catalog_search_icon" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products, ASIN, or tag..."
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="catalog_search_clear"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                  >
                    <FiX size={15} />
                  </button>
                )}
              </div>

              <select
                className="catalog_sort_select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                <option value="newest">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount_desc">Biggest Discount</option>
              </select>
            </div>
          </div>
        </div>

        <div className="latest_products_inner">
          <Row className="g-4">
            {loading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map((val) => (
                <Col key={val} xs={12} sm={6} md={4} lg={3}>
                  <div className="product_skeleton_card">
                    <SkeletonLoader height={190} borderRadius={10} />
                    <div
                      className="content_loader"
                      style={{ marginTop: "12px" }}
                    >
                      <SkeletonLoader height={18} />
                      <div style={{ marginTop: "8px" }}>
                        <SkeletonLoader height={14} />
                      </div>
                      <div style={{ marginTop: "14px" }}>
                        <SkeletonLoader height={28} width={110} />
                      </div>
                    </div>
                  </div>
                </Col>
              ))
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((val, i) => (
                <Col key={val?.id || i} xs={12} sm={6} md={4} lg={3}>
                  <ProductCategoryBox data={val} />
                </Col>
              ))
            ) : (
              <Col xs={12}>
                <div className="empty_category_state">
                  <BsFillInfoCircleFill size={28} color="#f3971b" />
                  <h4>No matching products found</h4>
                  <p>
                    Try clearing your search or selecting &ldquo;All&rdquo;
                    categories.
                  </p>
                  <button
                    type="button"
                    className="empty_category_btn"
                    style={{ border: 0, cursor: "pointer" }}
                    onClick={() => {
                      setSelectedCategory("ALL");
                      setSearchTerm("");
                      setSortBy("newest");
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              </Col>
            )}
          </Row>
        </div>
      </Container>
    </div>
  );
};

export default AllProductsCatalog;
