"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Col, Container, Row } from "react-bootstrap";
import { BsFillInfoCircleFill } from "react-icons/bs";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchProducts } from "@/src/store/slices/productSlice";

const ProductsCategory = ({ data }) => {
  const dispatch = useAppDispatch();
  const {
    items: allProducts,
    isLoading: storeLoading,
    lastFetched,
  } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (data?.category && !lastFetched && allProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [data?.category, lastFetched, allProducts.length, dispatch]);

  const productItems =
    allProducts?.filter((val) => val?.categoryType === data?.category) || [];
  const loading = storeLoading || (!lastFetched && allProducts.length === 0);

  return (
    <div className="latest_product_listing category_product_listing">
      <Container>
        <div className="latest_products_inner">
          <Row className="g-4">
            {loading ? (
              [1, 2, 3, 4].map((val) => (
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
            ) : productItems.length > 0 ? (
              productItems.map((val, i) => (
                <Col key={val?.id || i} xs={12} sm={6} md={4} lg={3}>
                  <ProductCategoryBox data={val} />
                </Col>
              ))
            ) : (
              <Col xs={12}>
                <div className="empty_category_state">
                  <BsFillInfoCircleFill size={28} color="#f3971b" />
                  <h4>No products found in this category yet</h4>
                  <p>
                    Check back soon or explore other categories from the
                    homepage.
                  </p>
                  <Link href="/" className="empty_category_btn">
                    Back to Home
                  </Link>
                </div>
              </Col>
            )}
          </Row>
        </div>
      </Container>
    </div>
  );
};

export default ProductsCategory;
