"use client";
import React, { useEffect, useState } from "react";
import AdminAuth from "../AdminAuth/AdminAuth";
import AddUser from "../AddUser/AddUser";
import ForgotPassword from "../ForgotPassword/ForgotPassword";
import ResetPassword from "../ResetPassword/ResetPassword";
import useAuthRedirect from "../useAuthRedirect/useAuthRedirect";

const Authentication = () => {
  const { isCheckingAuth } = useAuthRedirect();

  const [authType, setAuthType] = useState("login");
  const [oobCode, setOobCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const code = params.get("oobCode");

    if (mode === "resetPassword" && code) {
      setOobCode(code);
      setAuthType("reset");
    }
  }, []);

  const goToLogin = () => {
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", "/admin-panel-auth");
    }
    setOobCode("");
    setAuthType("login");
  };

  const showTabs = authType === "login" || authType === "signup";

  return (
    <div className="authentication_switch">
      <div className="auth_card_container">
        <div className="auth_header_logo">
          <div className="header_logo">
            <img src="/assets/images/dark-logo.svg" alt="ItemzFinder" />
          </div>
        </div>

        <div className="auth_card">
          {isCheckingAuth ? (
            <div className="auth_verifying_state" role="status" aria-live="polite">
              <div className="auth_verifying_spinner" />
              <h3>Verifying session...</h3>
              <p>Checking your admin authentication status.</p>
            </div>
          ) : (
            <>
              {showTabs && (
                <div className="auth_segmented_tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authType === "login"}
                    className={`auth_tab_btn ${authType === "login" ? "active" : ""}`}
                    onClick={() => setAuthType("login")}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authType === "signup"}
                    className={`auth_tab_btn ${authType === "signup" ? "active" : ""}`}
                    onClick={() => setAuthType("signup")}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {authType === "login" && (
                <AdminAuth onForgotPassword={() => setAuthType("forgot")} />
              )}
              {authType === "signup" && <AddUser setAuthType={setAuthType} />}
              {authType === "forgot" && (
                <ForgotPassword onBackToLogin={goToLogin} />
              )}
              {authType === "reset" && (
                <ResetPassword
                  oobCode={oobCode}
                  onSuccess={goToLogin}
                  onRequestNewLink={() => setAuthType("forgot")}
                  onBackToLogin={goToLogin}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Authentication;
