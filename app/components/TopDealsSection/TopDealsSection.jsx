"use client";
import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { Col, Container, Row } from "react-bootstrap";
import { FiArrowRight } from "react-icons/fi";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productSlice";

const TopDealsSection = () => {
  const dispatch = useAppDispatch();
  const {
    items,
    isLoading: loading,
    lastFetched,
  } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (!lastFetched && items.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, lastFetched, items.length]);

  const dealItems = useMemo(() => {
    if (!Array.isArray(items)) return [];
    return [...items]
      .filter((p) => Number(p?.discount_percentage) > 0)
      .sort(
        (a, b) =>
          (Number(b?.discount_percentage) || 0) -
          (Number(a?.discount_percentage) || 0)
      )
      .slice(0, 4);
  }, [items]);

  const isFetchingInitial = (loading || !lastFetched) && items.length === 0;
  if (!isFetchingInitial && dealItems.length === 0) {
    return null;
  }

  return (
    <section className="latest_product_listing top_deals_section">
      <Container>
        <div className="section_head_split">
          <div className="storefront_section_head">
            <h1>Today&apos;s Top Deals &amp; Savings</h1>
            <p className="storefront_section_sub">
              Handpicked price drops with verified savings
            </p>
          </div>
          <Link href="/products?sort=discount_desc" className="section_view_all_link">
            <span>View All Deals</span>
            <FiArrowRight size={15} />
          </Link>
        </div>

        <Row className="g-4">
          {isFetchingInitial
            ? [1, 2, 3, 4].map((val) => (
                <Col key={val} xs={12} sm={6} md={4} lg={3}>
                  <div className="product_skeleton_card">
                    <SkeletonLoader height={190} borderRadius={10} />
                    <div className="content_loader" style={{ marginTop: "12px" }}>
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
            : dealItems.map((val, i) => (
                <Col key={val?.id || i} xs={12} sm={6} md={4} lg={3}>
                  <ProductCategoryBox data={val} />
                </Col>
              ))}
        </Row>
      </Container>
    </section>
  );
};

export default TopDealsSection;
