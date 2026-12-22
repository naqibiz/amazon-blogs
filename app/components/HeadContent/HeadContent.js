"use client";
import Link from "next/link";
import React, { useEffect } from "react";
import { Container } from "react-bootstrap";
import {
  FiChevronRight,
  FiGrid,
  FiHome,
  FiTag,
} from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCategories } from "@/store/slices/categorySlice";
import { formatCategorySlug } from "@/utils/productUrl";

const HeadContent = ({
  data,
  title,
  subtitle,
  breadcrumbLabel = "Category",
}) => {
  const dispatch = useAppDispatch();
  const { items: categoryItems, lastFetched } = useAppSelector(
    (state) => state.categories
  );

  useEffect(() => {
    if (
      data?.category &&
      !data?.name &&
      !lastFetched &&
      categoryItems.length === 0
    ) {
      dispatch(fetchCategories());
    }
  }, [data?.category, data?.name, lastFetched, categoryItems.length, dispatch]);

  const matchedCategory = data?.category
    ? categoryItems?.find((c) => c?.category_slug === data.category)
    : null;

  const heading =
    data?.name ||
    matchedCategory?.category_name ||
    (data?.category ? formatCategorySlug(data.category) : "") ||
    title ||
    "Products";

  const isSupport = breadcrumbLabel === "Support";
  const isCatalog = breadcrumbLabel === "Catalog";

  const subText =
    subtitle ||
    (isCatalog
      ? "Curated Products • Verified Highlights • Active Price Drops"
      : isSupport
      ? "Questions • Product Suggestions • Direct Support"
      : `Curated Picks • Verified Specs • Deals in ${heading}`);

  return (
    <div className="head_inner_page_wrapper">
      <div className="head_wave_bg" aria-hidden="true">
        <svg
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M420,220 C620,170 760,40 1200,15 L1200,220 Z"
            fill="rgba(255, 255, 255, 0.03)"
          />
          <path
            d="M540,220 C760,185 900,85 1200,55 L1200,220 Z"
            fill="rgba(255, 255, 255, 0.025)"
          />
          <path
            d="M560,220 C760,180 910,75 1200,40"
            fill="none"
            stroke="rgba(254, 189, 105, 0.28)"
            strokeWidth="4"
          />
        </svg>
      </div>

      <Container>
        <div className="head_inner_page_wrapper_content">
          <div className="head_left_stack">
            <div className="head_crumb_line_wrap">
              <nav className="head_breadcrumb" aria-label="Breadcrumb">
                <Link href="/" className="head_breadcrumb_link">
                  <FiHome size={12} />
                  <span>Home</span>
                </Link>
                {!isSupport && (
                  <>
                    <FiChevronRight size={12} className="head_breadcrumb_sep" />
                    {isCatalog ? (
                      <span className="head_breadcrumb_mid">
                        {breadcrumbLabel}
                      </span>
                    ) : (
                      <Link href="/products" className="head_breadcrumb_link">
                        <span>Categories</span>
                      </Link>
                    )}
                  </>
                )}
                <FiChevronRight size={12} className="head_breadcrumb_sep" />
                <span className="head_breadcrumb_current">{heading}</span>
              </nav>
              <span className="head_crumb_fade_line" aria-hidden="true" />
            </div>

            <div className="head_title_accent_row">
              <span className="head_title_accent_bar" aria-hidden="true" />
              <h1 className="title">{heading}</h1>
            </div>

            <p className="head_subtitle">{subText}</p>
          </div>

          <div className="head_glass_capsule">
            <Link href="/" className="head_capsule_link">
              <FiHome size={14} />
              <span>Home</span>
            </Link>
            <span className="head_capsule_divider" aria-hidden="true" />
            {isSupport || !isCatalog ? (
              <Link href="/products" className="head_capsule_link">
                <FiGrid size={14} />
                <span>All Products</span>
              </Link>
            ) : (
              <Link
                href="/products?sort=discount_desc"
                className="head_capsule_link"
              >
                <FiTag size={14} />
                <span>Top Deals</span>
              </Link>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default HeadContent;
