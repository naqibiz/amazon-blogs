"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Form } from "react-bootstrap";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { FiShield } from "react-icons/fi";
import InputFormControl from "../InputFormControl/InputFormControl";
import Button from "../Button/Button";
import { toast } from "react-toastify";
import { toastStyle } from "@/app/_method/utils";
import { register } from "@/app/database/firebaseConfig";
import { useAppDispatch } from "@/src/store/hooks";
import { invalidateDashboardCache } from "@/src/store/slices/dashboardSlice";
import PanelHead from "../PanelHead/PanelHead";
import PasswordChecklist, {
  getPasswordChecks,
} from "../Authentication/PasswordChecklist";

const AddUser = ({ setAuthType }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmpasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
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
      const res = await register({
        email: form.email.trim(),
        password: form.password,
        fullName: form.fullname.trim(),
      });

      if (!res?.success) return;

      dispatch(invalidateDashboardCache());
      setForm({
        fullname: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      router.push("/panel/dashboard");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(
        error?.message || "Registration failed. Please try again.",
        toastStyle
      );
    } finally {
      setLoading(false);
    }
  };

  const isInsidePanel = !setAuthType;

  return (
    <div>
      {isInsidePanel && <PanelHead tittle="Security & User Access" />}

      <div
        className={isInsidePanel ? "admin_form_card" : "auth_section_body"}
        style={{
          marginTop: isInsidePanel ? "18px" : "0",
          maxWidth: isInsidePanel ? "680px" : "100%",
        }}
      >
        <div
          className={
            isInsidePanel ? "admin_form_header" : "auth_section_header"
          }
        >
          {!isInsidePanel && (
            <div className="auth_section_icon">
              <FiShield size={20} />
            </div>
          )}
          <div>
            <h3
              className={
                isInsidePanel ? "admin_form_title" : "auth_section_title"
              }
            >
              {isInsidePanel && (
                <FiShield style={{ marginRight: "8px", color: "#f3971b" }} />
              )}
              Register Administrator Account
            </h3>
            <p
              className={
                isInsidePanel ? "admin_form_subtitle" : "auth_section_subtitle"
              }
            >
              Grant dashboard management and catalog editing permissions
            </p>
          </div>
          {isInsidePanel && (
            <span className="admin_nav_count_badge">Role: Administrator</span>
          )}
        </div>

        <Form
          onSubmit={handleSubmit}
          style={{ marginTop: isInsidePanel ? "24px" : "0" }}
        >
          <InputFormControl
            required={true}
            label="Full Name *"
            type="text"
            name="fullname"
            placeholder="e.g. Sarah Jenkins"
            onChange={handleFormChange}
            value={form.fullname}
          />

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
            icon={
              passwordVisible ? <FaEyeSlash size={17} /> : <FaEye size={17} />
            }
            onClickIcon={() => setPasswordVisible(!passwordVisible)}
          />

          <InputFormControl
            required={true}
            label="Confirm Password *"
            type={confirmpasswordVisible ? "text" : "password"}
            name="confirmPassword"
            placeholder="••••••••"
            onChange={handleFormChange}
            value={form.confirmPassword}
            icon={
              confirmpasswordVisible ? (
                <FaEyeSlash size={17} />
              ) : (
                <FaEye size={17} />
              )
            }
            onClickIcon={() =>
              setConfirmPasswordVisible(!confirmpasswordVisible)
            }
          />

          <PasswordChecklist password={form.password} />

          <div style={{ marginTop: "20px" }}>
            <Button
              btnTitle="Create Administrator Account"
              loadingText="Creating Account..."
              type="submit"
              isLoading={loading}
              disabled={loading || !isPasswordValid}
            />
          </div>
        </Form>
      </div>
    </div>
  );
};

export default AddUser;
