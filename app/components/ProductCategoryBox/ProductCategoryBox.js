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

  return (
    <div className="latest_product_grid">
      <Link
        href={{
          pathname: "/single-product",
          query: {
            id: data?.id,
            type: data?.categoryType,
          },
        }}
      >
        <div className="product_image">
          {discountPercent > 0 ? (
            <span className="product_card_corner_badge discount">
              -{discountPercent}% OFF
            </span>
          ) : (
            data?.product_type === "Most Popular" && (
              <span className="product_card_corner_badge popular">
                Popular Pick
              </span>
            )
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
                {data?.product_price}
              </span>
              {hasDiscount && (
                <del className="product_list_price_del">
                  ${data?.product_original_price}
                </del>
              )}
            </div>
            <span className="product_card_cta_btn">
              View Deal &amp; Specs <FiArrowRight size={14} />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCategoryBox;
