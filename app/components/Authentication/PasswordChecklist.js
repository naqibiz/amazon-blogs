"use client";
import React from "react";
import { FiCheck, FiX } from "react-icons/fi";

export const getPasswordChecks = (password = "") => {
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*]/.test(password);

  return {
    hasLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
    isValid: hasLength && hasUpper && hasLower && hasNumber && hasSpecial,
  };
};

const PasswordChecklist = ({ password }) => {
  if (!password) return null;

  const { hasLength, hasUpper, hasLower, hasNumber, hasSpecial } =
    getPasswordChecks(password);

  const rules = [
    { met: hasLength, label: "8+ characters" },
    { met: hasUpper, label: "Uppercase letter" },
    { met: hasLower, label: "Lowercase letter" },
    { met: hasNumber, label: "Number" },
    { met: hasSpecial, label: "Special character (!@#$%^&*)" },
  ];

  return (
    <div className="admin_password_checklist">
      <span className="checklist_heading">Password Security Checklist:</span>
      <ul className="admin_checklist_ul">
        {rules.map((rule) => (
          <li key={rule.label} className={rule.met ? "valid" : "invalid"}>
            {rule.met ? <FiCheck /> : <FiX />} {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PasswordChecklist;
