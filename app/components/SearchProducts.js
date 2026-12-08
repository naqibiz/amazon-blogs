"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productSlice";

const SearchProducts = ({
  searchTerm,
  setSearchTerm,
  selectedCategorySlug = "ALL",
}) => {
  const dispatch = useAppDispatch();
  const {
    items: allProducts,
    isLoading: loading,
    lastFetched,
  } = useAppSelector((state) => state.products);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!lastFetched && allProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, lastFetched, allProducts.length]);

  useEffect(() => {
    if (!searchTerm || searchTerm.trim().length < 2) {
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(() => {
      setIsSearching(false);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const products = useMemo(() => {
    if (!searchTerm || searchTerm.trim().length < 2) {
      return [];
    }

    const term = searchTerm.trim().toLowerCase();
    return allProducts.filter((product) => {
      if (
        selectedCategorySlug &&
        selectedCategorySlug !== "ALL" &&
        product?.categoryType !== selectedCategorySlug
      ) {
        return false;
      }

      const title = product?.product_title?.toLowerCase() || "";
      const number =
        product?.product_number_sin?.toString().toLowerCase() || "";
      const category = product?.category?.toLowerCase() || "";
      const tags = Array.isArray(product?.tags)
        ? product.tags.join(" ").toLowerCase()
        : "";

      return (
        title.includes(term) ||
        number.includes(term) ||
        category.includes(term) ||
        tags.includes(term)
      );
    });
  }, [searchTerm, allProducts, selectedCategorySlug]);

  const showLoading = isSearching || (loading && allProducts.length === 0);

  return (
    <div className="search_products_wrapper">
      <div className="search_products_listing">
        <div className="search_products_grid">
          {showLoading ? (
            <div className="search_loading_state">
              <span className="search_spinner" aria-hidden="true" />
              <span>Searching products...</span>
            </div>
          ) : products?.length === 0 ? (
            <div className="search_empty_state">
              <FiSearch size={18} />
              <p>
                No products found for <strong>&ldquo;{searchTerm.trim()}&rdquo;</strong>
              </p>
            </div>
          ) : (
            <>
              <div className="search_suggestions_header">
                <span>
                  {products.length} {products.length === 1 ? "result" : "results"} found
                </span>
              </div>
              <ul>
                {products.slice(0, 8).map((val, i) => {
                  const hasDiscount = Number(val?.product_discount) > 0;
                  return (
                    <li key={val?.id || i} onClick={() => setSearchTerm("")}>
                      <Link
                        href={{
                          pathname: "/single-product",
                          query: {
                            id: val?.id,
                            type: val?.categoryType,
                          },
                        }}
                      >
                        <div className="search_product_grid_main">
                          <div className="search_product_image">
                            <img
                              src={val?.imageUrls?.[0]?.url}
                              alt={val?.product_title || "Product"}
                            />
                          </div>
                          <div className="search_product_content">
                            <p className="search_product_title">
                              {val?.product_title}
                            </p>
                            <div className="search_product_meta">
                              <span className="search_product_price">
                                ${val?.product_price}
                              </span>
                              {hasDiscount && (
                                <span className="search_discount_tag">
                                  -{val.product_discount}%
                                </span>
                              )}
                              {val?.category && (
                                <span className="search_product_cat">
                                  {val.category}
                                </span>
                              )}
                            </div>
                          </div>
                          <FiArrowRight className="search_row_arrow" size={15} />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchProducts;
