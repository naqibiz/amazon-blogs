import React from "react";
import SingleProductDetail from "@/app/components/SingleProduct/SingleProduct";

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
