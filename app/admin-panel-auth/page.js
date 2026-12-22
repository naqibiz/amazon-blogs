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
    type: "website",
    title: "Admin Sign In | ItemzFinder",
    description:
      "Sign in to the ItemzFinder admin dashboard to manage products, categories, and price sync.",
    url: "/admin-panel-auth",
    images: [
      {
        url: "/api/og?type=login",
        width: 1200,
        height: 630,
        alt: "Admin Sign In | ItemzFinder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Admin Sign In | ItemzFinder",
    description:
      "Sign in to the ItemzFinder admin dashboard to manage products, categories, and price sync.",
    images: ["/api/og?type=login"],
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
