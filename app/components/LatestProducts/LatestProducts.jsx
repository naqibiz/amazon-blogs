"use client";
import React, { useEffect, useMemo } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useRouter } from "next/navigation";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProducts } from "@/store/slices/productSlice";

const LatestProducts = () => {
  const router = useRouter();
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

  const productItems = useMemo(() => {
    return items?.filter((val) => val?.product_type === "Most Popular") || [];
  }, [items]);

  return (
    <Container>
      <div className="storefront_section_head">
        <h1>Our Newest Obsessions Have Arrived</h1>
        <p className="storefront_section_sub">
          Trending &amp; popular Amazon products picked for you
        </p>
      </div>
      <div className="latest_products_inner">
        <Row className="g-4">
          {(loading || !lastFetched) && items.length === 0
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
            : productItems.map((val, i) => (
                <Col key={val?.id || i} xs={12} sm={6} md={4} lg={3}>
                  <ProductCategoryBox data={val} />
                </Col>
              ))}
        </Row>
      </div>
    </Container>
  );
};

export default LatestProducts;
