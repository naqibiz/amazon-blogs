import React from "react";
import HeadContent from "@/app/components/HeadContent/HeadContent";
import AllProductsCatalog from "@/app/components/AllProductsCatalog/AllProductsCatalog";

export const metadata = {
  title: "All Products & Top Deals",
  description:
    "Browse the complete ItemzFinder catalog — filter by category, search by ASIN or keyword, and sort by biggest discounts.",
  openGraph: {
    type: "website",
    title: "All Products & Top Deals | ItemzFinder",
    description:
      "Browse the complete ItemzFinder catalog — filter by category, search by ASIN or keyword, and sort by biggest discounts.",
    url: "/products",
    images: [
      {
        url: "/api/og?type=catalog",
        width: 1200,
        height: 630,
        alt: "All Products & Top Deals | ItemzFinder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Products & Top Deals | ItemzFinder",
    description:
      "Browse the complete ItemzFinder catalog — filter by category, search by ASIN or keyword, and sort by biggest discounts.",
    images: ["/api/og?type=catalog"],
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
