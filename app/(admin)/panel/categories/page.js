import CategoryList from "@/app/components/PanelComponents/Categories/CategoryList";
import React from "react";

export const metadata = {
  title: "Categories",
};

const categoryIndex = () => {
  return (
    <div>
      <CategoryList />
    </div>
  );
};

export default categoryIndex;
