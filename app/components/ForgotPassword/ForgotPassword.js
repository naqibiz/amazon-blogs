"use client";
import React, { useState } from "react";
import { Form } from "react-bootstrap";
import { FiArrowLeft, FiCheckCircle, FiMail } from "react-icons/fi";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import { resetPassword } from "@/app/database/firebaseConfig";
import InputFormControl from "../InputFormControl/InputFormControl";
import Button from "../Button/Button";

const ForgotPassword = ({ onBackToLogin }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter your email address.", toastStyle);
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(trimmed);
      if (res?.success) {
        setSentEmail(trimmed);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth_section_body">
      <div className="auth_section_header">
        <div className="auth_section_icon">
          <FiMail size={20} />
        </div>
        <div>
          <h3 className="auth_section_title">Reset Your Password</h3>
          <p className="auth_section_subtitle">
            Enter your registered email address and we&apos;ll send you a
            password reset link.
          </p>
        </div>
      </div>

      {sentEmail ? (
        <div className="auth_sent_box">
          <FiCheckCircle size={28} className="auth_sent_icon" />
          <h4>Check Your Inbox</h4>
          <p>
            We&apos;ve sent a password reset link to{" "}
            <strong>{sentEmail}</strong>. Follow the link in your email to set
            a new password.
          </p>
          <div className="auth_sent_actions">
            <Button
              btnTitle="Resend Reset Link"
              loadingText="Sending Link..."
              type="button"
              isLoading={loading}
              onClick={handleSubmit}
            />
            <button
              type="button"
              className="auth_back_btn"
              onClick={onBackToLogin}
            >
              <FiArrowLeft size={15} /> Back to Sign In
            </button>
          </div>
        </div>
      ) : (
        <Form onSubmit={handleSubmit}>
          <InputFormControl
            required={true}
            label="Email Address *"
            type="email"
            name="email"
            placeholder="admin@example.com"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />

          <div style={{ marginTop: "20px" }}>
            <Button
              btnTitle="Send Reset Link"
              loadingText="Sending Link..."
              type="submit"
              isLoading={loading}
            />
          </div>

          <button
            type="button"
            className="auth_back_btn"
            onClick={onBackToLogin}
          >
            <FiArrowLeft size={15} /> Back to Sign In
          </button>
        </Form>
      )}
    </div>
  );
};

export default ForgotPassword;
