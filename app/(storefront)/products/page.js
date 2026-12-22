import React from "react";
import HeadContent from "@/app/components/HeadContent/HeadContent";
import AllProductsCatalog from "@/app/components/AllProductsCatalog/AllProductsCatalog";

export const metadata = {
  title: "All Products & Top Deals",
  description:
    "Browse the complete ItemzFinder catalog — filter by category, search by ASIN or keyword, and sort by biggest discounts.",
  openGraph: {
    title: "All Products & Top Deals | ItemzFinder",
    description:
      "Browse the complete ItemzFinder catalog — filter by category, search by ASIN or keyword, and sort by biggest discounts.",
    url: "/products",
  },
};

const ProductsPage = () => {
  return (
    <div className="middle_content">
      <HeadContent title="All Products" breadcrumbLabel="Catalog" />
      <AllProductsCatalog />
    </div>
  );
};

export default ProductsPage;
