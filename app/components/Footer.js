"use client";
import Link from "next/link";
import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import Subscribe from "./Subscribe/Subscribe";
import { BsInstagram } from "react-icons/bs";
import { FaFacebookSquare } from "react-icons/fa";
import { SiLinkedin } from "react-icons/si";
import { IoLogoYoutube } from "react-icons/io";
import { useAppSelector } from "@/store/hooks";

const Footer = () => {
  const { items: categoryItems } = useAppSelector((state) => state.categories);

  const quickLinks = [
    { title: "Home", link: "/" },
    { title: "All Products", link: "/products" },
    { title: "Contact Us", link: "/contact-us" },
  ];

  const categoryLinks =
    categoryItems && categoryItems.length > 0
      ? categoryItems.slice(0, 6).map((cat) => ({
          title: cat?.category_name,
          link: `/product-category?category=${encodeURIComponent(
            cat?.category_slug || ""
          )}&name=${encodeURIComponent(cat?.category_name || "")}`,
        }))
      : [
          { title: "Electronics", link: "/products" },
          { title: "Computers", link: "/products" },
          { title: "Smart Home", link: "/products" },
          { title: "Home & Kitchen", link: "/products" },
          { title: "Patio & Garden", link: "/products" },
          { title: "Fashion", link: "/products" },
        ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="amazon_footer_wrapper">
      <button
        type="button"
        className="amazon_back_to_top"
        onClick={scrollToTop}
      >
        Back to top
      </button>

      <div className="amazon_footer_main">
        <Container>
          <Row className="g-4">
            <Col lg={4} md={6}>
              <div className="amazon_footer_brand">
                <Link href="/">
                  <img
                    src="/assets/images/light-logo.svg"
                    alt="ItemzFinder"
                    className="footer_brand_logo"
                  />
                </Link>
                <p className="amazon_footer_desc">
                  ItemzFinder is a curated product discovery &amp; review
                  platform helping shoppers explore top-rated Amazon items with
                  clear specifications, verified highlights, and live deal
                  savings.
                </p>
                <div className="amazon_footer_socials">
                  <Link href="/" aria-label="Instagram">
                    <BsInstagram size={16} />
                  </Link>
                  <Link href="/" aria-label="Facebook">
                    <FaFacebookSquare size={16} />
                  </Link>
                  <Link href="/" aria-label="LinkedIn">
                    <SiLinkedin size={16} />
                  </Link>
                  <Link href="/" aria-label="YouTube">
                    <IoLogoYoutube size={16} />
                  </Link>
                </div>
              </div>
            </Col>

            <Col lg={2} md={6} xs={6}>
              <h4 className="amazon_footer_col_title">Quick Links</h4>
              <ul className="amazon_footer_links">
                {quickLinks.map((item) => (
                  <li key={item.title}>
                    <Link href={item.link}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </Col>

            <Col lg={2} md={6} xs={6}>
              <h4 className="amazon_footer_col_title">Categories</h4>
              <ul className="amazon_footer_links">
                {categoryLinks.map((item) => (
                  <li key={item.title}>
                    <Link href={item.link}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </Col>

            <Col lg={4} md={6}>
              <div className="amazon_footer_newsletter">
                <h4 className="amazon_footer_col_title">
                  Stay Updated on Deals
                </h4>
                <p className="amazon_newsletter_sub">
                  Get notified on top price drops, new arrivals &amp; curated
                  finds.
                </p>
                <div className="footer_subscribe">
                  <Subscribe />
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <div className="amazon_footer_bottom">
        <Container>
          <div className="amazon_footer_bottom_inner">
            <Link href="/" className="amazon_footer_mini_logo">
              <img src="/assets/images/light-logo.svg" alt="ItemzFinder" />
            </Link>
            <p className="amazon_footer_copy">
              © {new Date().getFullYear()} ItemzFinder. All rights reserved.
              Curated product picks &amp; deal highlights.
            </p>
          </div>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;
