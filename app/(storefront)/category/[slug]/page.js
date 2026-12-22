import React from "react";
import ProductsCategory from "@/app/components/ProductsCategory/ProductsCategory";
import HeadContent from "@/app/components/HeadContent/HeadContent";
import { buildCategoryMetadata } from "@/services/firebase/seo.service";

export async function generateMetadata({ params }) {
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";
  return buildCategoryMetadata({
    slug,
    path: slug ? `/category/${encodeURIComponent(slug)}` : "/products",
  });
}

const CategorySlugPage = ({ params }) => {
  const category = params?.slug ? decodeURIComponent(params.slug) : "";

  return (
    <div className="middle_content">
      <HeadContent data={{ category }} />
      <ProductsCategory data={{ category }} />
    </div>
  );
};

export default CategorySlugPage;
