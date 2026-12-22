import React from "react";
import ProductsCategory from "@/app/components/ProductsCategory/ProductsCategory";
import HeadContent from "@/app/components/HeadContent/HeadContent";
import { buildCategoryMetadata } from "@/services/firebase/seo.service";

export async function generateMetadata({ searchParams }) {
  const slug = searchParams?.category || "";
  const name = searchParams?.name || "";
  return buildCategoryMetadata({
    slug,
    name,
    path: slug ? `/category/${encodeURIComponent(slug)}` : "/products",
  });
}

const ProductsIndex = ({ searchParams }) => {
  return (
    <div className="middle_content">
      <HeadContent data={searchParams} />
      <ProductsCategory data={searchParams} />
    </div>
  );
};

export default ProductsIndex;
