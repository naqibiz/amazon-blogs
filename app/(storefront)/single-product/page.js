import React from "react";
import SingleProductDetail from "@/app/components/SingleProduct/SingleProduct";
import { buildProductMetadata } from "@/services/firebase/seo.service";

export async function generateMetadata({ searchParams }) {
  const id = searchParams?.id || "";
  return buildProductMetadata({ id });
}

const singleProductIndex = ({ searchParams }) => {
  return (
    <div className="middle_content">
      <SingleProductDetail data={searchParams} />
    </div>
  );
};

export default singleProductIndex;
