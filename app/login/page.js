"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import * as Yup from "yup";
import { eventPartnerLogin, eventUserLogin } from "../../src/api/adminApi";
import { useAuthContext } from "../../src/context/AuthContext";

const loginValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export default function LoginPage() {
  const router = useRouter();
  const [localUserType, setLocalUserType] = useState("eventUser");
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { user, setUser, setSelectedEventPartner, setUserType, setIsAuthenticated } =
    useAuthContext();
  const formikRef = useRef(null);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  useEffect(() => {
    if (formikRef.current) formikRef.current.resetForm();
    setServerError("");
  }, [localUserType]);

  const handleLogin = async (values, { setSubmitting }) => {
    setServerError("");
    try {
      let response;
      if (localUserType === "eventPartner") {
        response = await eventPartnerLogin(values.email, values.password);
      } else {
        response = await eventUserLogin(values.email, values.password);
      }

      if (response.isOk) {
        const userData =
          localUserType === "eventPartner"
            ? response.data.eventPartner
            : response.data.user;

        if (!userData) {
          setServerError("Login response format error");
          return;
        }

        localStorage.setItem("_id", userData._id);
        localStorage.setItem("role", localUserType);
        localStorage.setItem("token", response.token);

        if (localUserType === "eventUser" && userData.eventPartnerId) {
          localStorage.setItem("selectedEventPartner", userData.eventPartnerId);
          setSelectedEventPartner(userData.eventPartnerId);
        }

        setUser(userData);
        setUserType(localUserType);
        setIsAuthenticated(true);
        router.replace("/");
      } else {
        setServerError(response.message || "Invalid email or password");
      }
    } catch (err) {
      console.error("Login error:", err);
      setServerError("Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="auth-top">
          <img src="/HiIndia.png" alt="HiIndia Events" />
        </div>

        <div className="auth-form-wrapper">
          <h2>Welcome Back.</h2>

          <div className="radio-row">
            <label onClick={() => setLocalUserType("eventUser")}>
              <span
                className={`radio-circle ${
                  localUserType === "eventUser" ? "selected" : ""
                }`}
              />
              Scan User
            </label>
            <label onClick={() => setLocalUserType("eventPartner")}>
              <span
                className={`radio-circle ${
                  localUserType === "eventPartner" ? "selected" : ""
                }`}
              />
              Event Partner
            </label>
          </div>

          <Formik
            innerRef={formikRef}
            initialValues={{ email: "", password: "" }}
            validationSchema={loginValidationSchema}
            onSubmit={handleLogin}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              values,
              errors,
              touched,
              isSubmitting,
            }) => (
              <form onSubmit={handleSubmit}>
                <label className="field-label">
                  User name/Email ID <span className="asterisk">*</span>
                </label>
                <div className="input-wrapper">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    name="email"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.email}
                    autoCapitalize="none"
                  />
                </div>
                {errors.email && touched.email && (
                  <div className="error-text">{errors.email}</div>
                )}

                <label className="field-label">
                  Password <span className="asterisk">*</span>
                </label>
                <div className="input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    name="password"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.password}
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="mi" style={{ fontSize: 20 }}>
                      {showPassword ? "visibility" : "visibility_off"}
                    </span>
                  </button>
                </div>
                {errors.password && touched.password && (
                  <div className="error-text">{errors.password}</div>
                )}

                {serverError ? (
                  <div className="server-error">{serverError}</div>
                ) : null}

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Logging in..." : "Login"}
                </button>

                <div className="auth-footer">
                  <span>Don&apos;t have an account?&nbsp;</span>
                  <button type="button" onClick={() => router.push("/signup")}>
                    Sign Up
                  </button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}
