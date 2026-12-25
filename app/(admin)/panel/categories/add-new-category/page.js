import AddNewCategory from "@/app/components/PanelComponents/Categories/AddNewCategory";
import React from "react";

export const metadata = {
  title: "Add New Category",
};

const NewCategoryIndex = ({ searchParams }) => {
  return (
    <div>
      <AddNewCategory data={searchParams} />
    </div>
  );
};

export default NewCategoryIndex;
