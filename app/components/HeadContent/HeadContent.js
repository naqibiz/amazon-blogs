"use client";
import Link from "next/link";
import React from "react";
import { Container } from "react-bootstrap";
import { FiChevronRight, FiHome } from "react-icons/fi";

const HeadContent = ({ data, title }) => {
  const heading = data?.name || title || "Products";

  return (
    <div className="head_inner_page_wrapper">
      <Container>
        <div className="head_inner_page_wrapper_content">
          <nav className="head_breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="head_breadcrumb_link">
              <FiHome size={13} /> Home
            </Link>
            <FiChevronRight size={13} />
            <span>Category</span>
            <FiChevronRight size={13} />
            <span className="head_breadcrumb_current">{heading}</span>
          </nav>
          <h1 className="title">{heading}</h1>
        </div>
      </Container>
    </div>
  );
};

export default HeadContent;
