"use client";

import React, { useState } from "react";
import { Form } from "react-bootstrap";
import InputFormControl from "../InputFormControl/InputFormControl";
import Button from "../Button/Button";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { FiLogIn } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { login } from "@/app/database/firebaseConfig";

const AdminAuth = ({ onForgotPassword }) => {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login({
        email: form.email.trim(),
        password: form.password,
      });
      if (res?.success) {
        router.push("/panel/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth_section_body">
      <div className="auth_section_header">
        <div className="auth_section_icon">
          <FiLogIn size={20} />
        </div>
        <div>
          <h3 className="auth_section_title">Welcome Back</h3>
          <p className="auth_section_subtitle">
            Sign in to manage ItemzFinder dashboard &amp; catalog
          </p>
        </div>
      </div>

      <Form onSubmit={handleSubmit}>
        <InputFormControl
          required={true}
          label="Email Address *"
          type="email"
          name="email"
          placeholder="admin@example.com"
          onChange={handleFormChange}
          value={form.email}
        />
        <InputFormControl
          required={true}
          label="Password *"
          type={passwordVisible ? "text" : "password"}
          name="password"
          placeholder="••••••••"
          onChange={handleFormChange}
          value={form.password}
          icon={passwordVisible ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
          onClickIcon={() => setPasswordVisible(!passwordVisible)}
        />

        <div className="auth_forgot_row">
          <button
            type="button"
            className="auth_forgot_link"
            onClick={onForgotPassword}
          >
            Forgot Password?
          </button>
        </div>

        <Button
          btnTitle="Sign In"
          loadingText="Signing In..."
          type="submit"
          isLoading={loading}
        />
      </Form>
    </div>
  );
};

export default AdminAuth;
