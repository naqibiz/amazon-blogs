"use client";
import Link from "next/link";
import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import Subscribe from "./Subscribe/Subscribe";
import { MdLocalPhone, MdEmail } from "react-icons/md";
import { RiArrowRightSFill } from "react-icons/ri";
import { BsInstagram } from "react-icons/bs";
import { FaFacebookSquare } from "react-icons/fa";
import { SiLinkedin } from "react-icons/si";
import { IoLogoYoutube } from "react-icons/io";

const Footer = () => {
  const footerColumns = [
    {
      title: "Quick Links",
      items: [
        { title: "Home", link: "/" },
        { title: "About Us", link: "/" },
        { title: "Products", link: "/" },
        { title: "Contact Us", link: "/contact-us" },
      ],
    },
    {
      title: "Categories",
      items: [
        { title: "Electronics", link: "/" },
        { title: "Computers", link: "/" },
        { title: "Smart Home", link: "/" },
        { title: "Arts & Crafts", link: "/" },
        { title: "Women's Fashion", link: "/" },
        { title: "Men's Fashion", link: "/" },
      ],
    },
  ];

  return (
    <footer className="footer_section">
      <Container>
        <Row className="g-4">
          <Col lg={4} md={6}>
            <div className="fooer_logo_section">
              <Link href="/">
                <img
                  src="/assets/images/light-logo.svg"
                  alt="ItemzFinder"
                  className="footer_brand_logo"
                />
              </Link>
              <p className="short_overview_text">
                ItemzFinder is a curated product discovery &amp; review platform
                helping shoppers explore top-rated Amazon items with clear
                specifications, verified highlights, and live deal savings.
              </p>
              <div className="footer_contact_mini">
                <Link href="mailto:itemzfinder@gmail.com">
                  <MdEmail size={16} /> itemzfinder@gmail.com
                </Link>
                <Link href="tel:+923312299471">
                  <MdLocalPhone size={16} /> +92 331 2299471
                </Link>
              </div>
            </div>
          </Col>

          {footerColumns.map((col) => (
            <Col lg={2} md={6} xs={6} key={col.title}>
              <p className="footer_link_title">
                <span className="title">{col.title}</span>
              </p>
              <ul className="footer_navigations">
                {col.items.map((item) => (
                  <li className="item_link" key={item.title}>
                    <Link href={item.link}>
                      <RiArrowRightSFill color="#f3971b" size={16} />
                      <span>{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Col>
          ))}

          <Col lg={4} md={6}>
            <div className="get_in_touch">
              <p className="footer_link_title">
                <span className="title">Get in Touch</span>
              </p>
              <div className="social_icons">
                <ul>
                  <li>
                    <Link href="/" aria-label="Instagram">
                      <BsInstagram size={18} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/" aria-label="Facebook">
                      <FaFacebookSquare size={18} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/" aria-label="LinkedIn">
                      <SiLinkedin size={18} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/" aria-label="YouTube">
                      <IoLogoYoutube size={18} />
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="footer_subscribe">
                <Subscribe />
              </div>
            </div>
          </Col>
        </Row>

        <div className="copy_right_section">
          <div className="copy_right_inner">
            <p>
              © {new Date().getFullYear()} ItemzFinder. All rights reserved. As
              an Amazon Associate I earn from qualifying purchases.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
