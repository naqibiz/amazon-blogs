"use client";
import React, { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import { LuSearch } from "react-icons/lu";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RiLogoutCircleLine } from "react-icons/ri";
import { signOut } from "firebase/auth";
import { auth } from "../database/firebaseConfig";
import { toast } from "react-toastify";
import { toastStyle } from "../_method/utils";
import useAuthRedirect from "./useAuthRedirect/useAuthRedirect";
import SearchProducts from "./SearchProducts";

const HeaderTop = () => {
  const router = useRouter();
  const { currentUser } = useAuthRedirect();
  const [searchTerm, setSearchTerm] = useState("");

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully", toastStyle);
      router.push("/admin-panel-auth");
    } catch (error) {
      console.error("Logout error", error);
      toast.error("Failed to log out", toastStyle);
    }
  };

  return (
    <div className="header_top_content">
      <div className="header_logo">
        <Link href={"/"}>
          <img src="/assets/images/light-logo.svg" alt="itemzfinder" />
        </Link>
      </div>
      <div className="search-blog">
        <Form
          className="amazon_search_form"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <input
            className="amazon_search_input"
            placeholder="Search products, brands, and categories..."
            required
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            type="text"
            aria-label="Search Products"
          />
          <button
            type="submit"
            className="amazon_search_btn"
            aria-label="Search"
          >
            <LuSearch size={19} />
          </button>
        </Form>
        {searchTerm.trim().length >= 2 && (
          <SearchProducts
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
        )}
      </div>
      {currentUser && (
        <div className="header_right_section">
          <button className="logout_panel" onClick={() => handleLogout()}>
            <RiLogoutCircleLine size={22} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default HeaderTop;
