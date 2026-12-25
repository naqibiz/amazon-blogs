import ProductList from "@/app/components/PanelComponents/Products/ProductList";
import React from "react";

export const metadata = {
  title: "Products",
};

const productIndex = () => {
  return (
    <div>
      <ProductList />
    </div>
  );
};

export default productIndex;
