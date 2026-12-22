import React from "react";
import ProductsCategory from "@/app/components/ProductsCategory/ProductsCategory";
import HeadContent from "@/app/components/HeadContent/HeadContent";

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
