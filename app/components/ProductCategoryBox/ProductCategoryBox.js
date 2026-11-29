"use client";
import Link from "next/link";
import React from "react";
import { BsCurrencyDollar } from "react-icons/bs";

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
          <img
            src={data?.imageUrls[0]?.url}
            alt={data?.product_title || "Product"}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="product-content">
          <div className="sponsored_type">
            {data?.product_type === "Most Popular" && (
              <p className="sponsored">{data?.product_type}</p>
            )}
          </div>
          <p className="product-title">{data?.product_title}</p>
          <p className="product-description">
            {data?.product_short_description}
          </p>
          <div className="product_price_main">
            {discountPercent > 0 && (
              <span className="product_discount_badge">-{discountPercent}%</span>
            )}
            <p className="product-price">
              <sup>
                <BsCurrencyDollar />
              </sup>
              {data?.product_price}
            </p>
            {hasDiscount && <del>${data?.product_original_price}</del>}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCategoryBox;
