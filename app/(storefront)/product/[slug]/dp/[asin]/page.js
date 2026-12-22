import React from "react";
import SingleProductDetail from "@/app/components/SingleProduct/SingleProduct";
import { buildProductMetadata } from "@/services/firebase/seo.service";

export async function generateMetadata({ params }) {
  const asin = params?.asin ? decodeURIComponent(params.asin) : "";
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";
  return buildProductMetadata({
    asin,
    path:
      slug && asin
        ? `/product/${encodeURIComponent(slug)}/dp/${encodeURIComponent(asin)}`
        : "",
  });
}

const AmazonStyleProductPage = ({ params }) => {
  const asin = params?.asin ? decodeURIComponent(params.asin) : "";
  const slug = params?.slug ? decodeURIComponent(params.slug) : "";

  return (
    <div className="middle_content">
      <SingleProductDetail data={{ asin, slug }} />
    </div>
  );
};

export default AmazonStyleProductPage;
