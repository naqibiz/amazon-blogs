import React from "react";
import MainLayoutComp from "@/app/components/MainLayoutComp/MainLayoutComp";
import ProgressBarRouting from "@/app/components/ProgressBarRouting/ProgressBarRouting";

export const metadata = {
  title: {
    template: "%s | ItemzFinder Admin",
    default: "Admin Panel | ItemzFinder",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return (
    <>
      <ProgressBarRouting />
      <MainLayoutComp>{children}</MainLayoutComp>
    </>
  );
}
