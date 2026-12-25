import AddUser from "@/app/components/AddUser/AddUser";
import React from "react";

export const metadata = {
  title: "Users",
};

const adduserIndex = () => {
  return (
    <div>
      <AddUser />
    </div>
  );
};

export default adduserIndex;
