import React from "react";
import Authentication from "../components/Authentication/Authentication";

export const metadata = {
  title: "Admin Sign In",
  description:
    "Sign in to the ItemzFinder admin dashboard to manage products, categories, and price sync.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Admin Sign In | ItemzFinder",
    description:
      "Sign in to the ItemzFinder admin dashboard to manage products, categories, and price sync.",
    url: "/admin-panel-auth",
  },
};

const page = () => {
  return (
    <div>
      <Authentication />
    </div>
  );
};

export default page;
