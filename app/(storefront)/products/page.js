import React from "react";
import HeadContent from "@/app/components/HeadContent/HeadContent";
import AllProductsCatalog from "@/app/components/AllProductsCatalog/AllProductsCatalog";

const ProductsPage = () => {
  return (
    <div className="middle_content">
      <HeadContent title="All Products" breadcrumbLabel="Catalog" />
      <AllProductsCatalog />
    </div>
  );
};

export default ProductsPage;
