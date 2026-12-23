"use client";
import React, { useEffect, useRef, useState } from "react";
import HeaderTop from "./HeaderTop";
import HeaderBottom from "./HeaderBottom";
import { Container } from "react-bootstrap";
import { CgMenu } from "react-icons/cg";
import Drawer from "react-modern-drawer";
import "react-modern-drawer/dist/index.css";
import AllCategoryDrawer from "./AllCategoryDrawer/AllCategoryDrawer";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchNavigations,
  toggleCategoryDrawer,
} from "@/store/slices/navSlice";
import { fetchCategories } from "@/store/slices/categorySlice";

const Header = () => {
  const dispatch = useAppDispatch();
  const headerTopRef = useRef(null);
  const [isSticky, setIsSticky] = useState(false);
  const {
    items: navigationItems,
    mostPopular: navigationMostPopular,
    isLoading: loading,
    isCategoryDrawerOpen: isOpen,
    lastFetched,
  } = useAppSelector((state) => state.navigation);
  const { items: categoryItems, lastFetched: catLastFetched } = useAppSelector(
    (state) => state.categories
  );

  useEffect(() => {
    if (!lastFetched && navigationItems.length === 0) {
      dispatch(fetchNavigations());
    }
    if (!catLastFetched && categoryItems.length === 0) {
      dispatch(fetchCategories());
    }
  }, [
    dispatch,
    lastFetched,
    navigationItems.length,
    catLastFetched,
    categoryItems.length,
  ]);

  useEffect(() => {
    const onScroll = () => {
      const threshold = headerTopRef.current?.offsetHeight || 68;
      const next = window.scrollY >= threshold;
      setIsSticky((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleCategoryDrawer = () => {
    dispatch(toggleCategoryDrawer());
  };

  return (
    <>
      <Drawer
        open={isOpen}
        onClose={handleCategoryDrawer}
        direction="left"
        zIndex={1200}
        className="category_menu_drawer"
      >
        <AllCategoryDrawer
          handleCategoryDrawer={handleCategoryDrawer}
          navigationItems={navigationItems}
          categoryItems={categoryItems}
        />
      </Drawer>
      <header className="header_warpper">
        <div>
          <div className="header_top" ref={headerTopRef}>
            <div className="header_top_inner">
              <HeaderTop />
            </div>
          </div>
          {isSticky && <div className="header_bottom_spacer" />}
          <div className={`header_bottom ${isSticky ? "sticky_nav" : ""}`}>
            <div className="header_bottom_innner">
              <div className="header_bottom_left_controls">
                <button
                  type="button"
                  className="muenu_bar_drawar"
                  onClick={handleCategoryDrawer}
                  aria-label="Open categories menu"
                >
                  <CgMenu color="#fff" size={17} />
                  <span>All</span>
                </button>
                <Link
                  href="/"
                  className={`sticky_header_logo ${isSticky ? "visible" : ""}`}
                >
                  <img
                    src="/assets/images/site-url-logo.svg"
                    alt="ItemzFinder"
                  />
                </Link>
              </div>
              <Container>
                <HeaderBottom
                  navigationItems={navigationMostPopular}
                  loading={loading || (!lastFetched && navigationItems.length === 0)}
                />
              </Container>
              <div
                className={`sticky_header_actions ${isSticky ? "visible" : ""}`}
              >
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
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
