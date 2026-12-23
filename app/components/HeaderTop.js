"use client";
import React, { useEffect, useRef, useState } from "react";
import { Form } from "react-bootstrap";
import { LuSearch } from "react-icons/lu";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiLogoutCircleLine } from "react-icons/ri";
import { signOut } from "firebase/auth";
import { auth } from "../database/firebaseConfig";
import { toast } from "react-toastify";
import { toastStyle } from "../_method/utils";
import useAuthRedirect from "./useAuthRedirect/useAuthRedirect";
import SearchProducts from "./SearchProducts";
import { useAppSelector } from "@/store/hooks";

const HeaderTop = () => {
  const router = useRouter();
  const dropdownRef = useRef(null);
  const { currentUser } = useAuthRedirect();
  const { items: categoryItems } = useAppSelector((state) => state.categories);

  const [searchTerm, setSearchTerm] = useState("");
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState({
    slug: "ALL",
    name: "All",
  });

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsCatOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setIsCatOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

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

  const handleSelectCategory = (slug, name) => {
    setSelectedCat({ slug, name });
    setIsCatOpen(false);
  };

  return (
    <div className="header_top_content">
      <div className="header_logo">
        <Link href={"/"}>
          <img src="/assets/images/site-url-logo.svg" alt="itemzfinder" />
        </Link>
      </div>
      <div className="search-blog">
        <Form
          className="amazon_search_form"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <div className="amazon_search_cat_wrap" ref={dropdownRef}>
            <button
              type="button"
              className="amazon_search_prefix"
              onClick={() => setIsCatOpen((prev) => !prev)}
              aria-expanded={isCatOpen}
              aria-haspopup="listbox"
            >
              <span className="amazon_search_prefix_label">
                {selectedCat.name}
              </span>
              <FiChevronDown
                size={13}
                className={isCatOpen ? "rotated" : ""}
              />
            </button>

            {isCatOpen && (
              <div className="amazon_search_dropdown" role="listbox">
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedCat.slug === "ALL"}
                  className={`amazon_search_dropdown_item ${
                    selectedCat.slug === "ALL" ? "active" : ""
                  }`}
                  onClick={() => handleSelectCategory("ALL", "All")}
                >
                  <span>All Categories</span>
                  {selectedCat.slug === "ALL" && <FiCheck size={14} />}
                </button>
                {categoryItems?.map((cat) => {
                  const isActive = selectedCat.slug === cat?.category_slug;
                  return (
                    <button
                      key={cat?.id || cat?.category_slug}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`amazon_search_dropdown_item ${
                        isActive ? "active" : ""
                      }`}
                      onClick={() =>
                        handleSelectCategory(
                          cat?.category_slug || "ALL",
                          cat?.category_name || "All"
                        )
                      }
                    >
                      <span>{cat?.category_name}</span>
                      {isActive && <FiCheck size={14} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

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
            selectedCategorySlug={selectedCat.slug}
          />
        )}
      </div>
      <div className="header_right_section">
        {currentUser ? (
          <button className="logout_panel" onClick={() => handleLogout()}>
            <RiLogoutCircleLine size={20} />
            <span>Logout</span>
          </button>
        ) : (
          <div className="amazon_header_actions">
            <Link
              href="/products?sort=discount_desc"
              className="amazon_header_action"
            >
              <span className="action_sub">Trending</span>
              <span className="action_main">Top Deals</span>
            </Link>
            <Link href="/contact-us" className="amazon_header_action">
              <span className="action_sub">Need Help?</span>
              <span className="action_main">Contact Us</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeaderTop;
