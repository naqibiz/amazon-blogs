"use client";
import Link from "next/link";
import React from "react";
import { FiArrowRight } from "react-icons/fi";

const ProductCategoryBox = ({ data }) => {
  const currentPrice = parseFloat(data?.product_price);
  const originalPrice = parseFloat(data?.product_original_price);
  const hasDiscount =
    Number.isFinite(currentPrice) &&
    Number.isFinite(originalPrice) &&
    originalPrice > currentPrice &&
    currentPrice > 0;
  const discountPercent = hasDiscount
    ? Number(data?.discount_percentage) ||
      Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  const priceStr =
    data?.product_price !== undefined && data?.product_price !== null
      ? String(data.product_price)
      : "0";
  const [wholePart, decimalPart] = priceStr.split(".");

  return (
    <div className="latest_product_grid amazon_product_card">
      <Link
        href={{
          pathname: "/single-product",
          query: {
            id: data?.id,
            type: data?.categoryType,
          },
        }}
      >
        <div className="product_image amazon_image_stage">
          {data?.product_type === "Most Popular" && (
            <span className="amazon_bestseller_ribbon">Popular Pick</span>
          )}
          <img
            src={data?.imageUrls?.[0]?.url}
            alt={data?.product_title || "Product"}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="product-content">
          {data?.category && (
            <span className="product_card_category_tag">{data.category}</span>
          )}
          <p className="product-title">{data?.product_title}</p>
          <p className="product-description">
            {data?.product_short_description}
          </p>
          <div className="product_card_footer">
            <div className="product_price_inline_row">
              {discountPercent > 0 && (
                <span className="product_discount_badge">
                  -{discountPercent}%
                </span>
              )}
              <span className="product_price_inline">
                <span className="currency_symbol">$</span>
                <span className="price_whole">{wholePart}</span>
                {decimalPart && (
                  <span className="price_cents">{decimalPart}</span>
                )}
              </span>
              {hasDiscount && (
                <span className="amazon_list_price_wrap">
                  List:{" "}
                  <del className="product_list_price_del">
                    ${data?.product_original_price}
                  </del>
                </span>
              )}
            </div>
            <span className="amazon_pill_cta_btn">
              View Deal &amp; Specs <FiArrowRight size={14} />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCategoryBox;
