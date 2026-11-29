"use client";

import React, { useEffect } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { BsFillInfoCircleFill } from "react-icons/bs";
import ProductCategoryBox from "../ProductCategoryBox/ProductCategoryBox";
import SkeletonLoader from "../SkeletonLoader/SkeletonLoader";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { fetchProducts } from "@/src/store/slices/productSlice";

const ProductsCategory = ({ data }) => {
  const dispatch = useAppDispatch();
  const { items: allProducts, loading: storeLoading } = useAppSelector(
    (state) => state.products
  );

  useEffect(() => {
    if (data?.category && (!allProducts || allProducts.length === 0)) {
      dispatch(fetchProducts());
    }
  }, [data?.category, allProducts, dispatch]);

  const productItems =
    allProducts?.filter((val) => val?.categoryType === data?.category) || [];
  const loading = storeLoading && allProducts.length === 0;

  return (
    <div className="latest_product_listing category_product_listing">
      <Container>
        <div className="latest_products_inner">
          <Row>
            {loading
              ? [1, 2, 3, 4].map((val) => (
                  <Col lg={3} key={val}>
                    <SkeletonLoader height={170} />
                    <div className="content_loader">
                      <SkeletonLoader height={260} />
                    </div>
                  </Col>
                ))
              : productItems.map((val, i) => (
                  <Col lg={3} key={i}>
                    <ProductCategoryBox data={val} />
                  </Col>
                ))}
          </Row>
        </div>
      </Container>
    </div>
  );
};

export default ProductsCategory;
