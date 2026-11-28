"use client";
import React, { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { FiAlertCircle, FiArrowLeft, FiLock } from "react-icons/fi";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import {
  confirmNewPassword,
  verifyResetCode,
} from "@/app/database/firebaseConfig";
import InputFormControl from "../InputFormControl/InputFormControl";
import Button from "../Button/Button";
import PasswordChecklist, {
  getPasswordChecks,
} from "../Authentication/PasswordChecklist";

const ResetPassword = ({ oobCode, onSuccess, onRequestNewLink, onBackToLogin }) => {
  const [verifying, setVerifying] = useState(true);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [codeError, setCodeError] = useState("");

  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const checkCode = async () => {
      if (!oobCode) {
        setCodeError("Missing password reset code.");
        setVerifying(false);
        return;
      }
      const res = await verifyResetCode(oobCode);
      if (!active) return;
      if (res?.success) {
        setVerifiedEmail(res.email || "");
      } else {
        setCodeError(
          res?.error || "This password reset link is invalid or has expired."
        );
      }
      setVerifying(false);
    };
    checkCode();
    return () => {
      active = false;
    };
  }, [oobCode]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const { isValid: isPasswordValid } = getPasswordChecks(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isPasswordValid) {
      toast.error(
        "Please meet all password security requirements before proceeding.",
        toastStyle
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match.", toastStyle);
      return;
    }

    setLoading(true);
    try {
      const res = await confirmNewPassword(oobCode, form.password);
      if (res?.success) {
        onSuccess?.();
      }
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="auth_reset_status">
        <span className="spinner spinner_dark" aria-hidden="true" />
        <p>Verifying your password reset link...</p>
      </div>
    );
  }

  if (codeError) {
    return (
      <div className="auth_reset_status">
        <FiAlertCircle size={32} className="auth_error_icon" />
        <h4>Reset Link Unavailable</h4>
        <p>{codeError}</p>
        <div className="auth_sent_actions">
          <Button
            btnTitle="Request New Reset Link"
            type="button"
            onClick={onRequestNewLink}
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
    );
  }

  return (
    <div className="auth_section_body">
      <div className="auth_section_header">
        <div className="auth_section_icon">
          <FiLock size={20} />
        </div>
        <div>
          <h3 className="auth_section_title">Create New Password</h3>
          <p className="auth_section_subtitle">
            {verifiedEmail
              ? `Resetting password for ${verifiedEmail}`
              : "Enter and confirm your new password below."}
          </p>
        </div>
      </div>

      <Form onSubmit={handleSubmit}>
        <InputFormControl
          required={true}
          label="New Password *"
          type={passwordVisible ? "text" : "password"}
          name="password"
          placeholder="••••••••"
          onChange={handleFormChange}
          value={form.password}
          icon={passwordVisible ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
          onClickIcon={() => setPasswordVisible(!passwordVisible)}
        />

        <InputFormControl
          required={true}
          label="Confirm New Password *"
          type={confirmVisible ? "text" : "password"}
          name="confirmPassword"
          placeholder="••••••••"
          onChange={handleFormChange}
          value={form.confirmPassword}
          icon={confirmVisible ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
          onClickIcon={() => setConfirmVisible(!confirmVisible)}
        />

        <PasswordChecklist password={form.password} />

        <div style={{ marginTop: "20px" }}>
          <Button
            btnTitle="Update Password"
            loadingText="Updating Password..."
            type="submit"
            isLoading={loading}
            disabled={
              loading ||
              !isPasswordValid ||
              form.password !== form.confirmPassword
            }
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
    </div>
  );
};

export default ResetPassword;
