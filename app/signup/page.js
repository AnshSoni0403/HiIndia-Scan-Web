"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
  handleSignup,
  fetchActiveCountries,
  verifySignupCode,
} from "../../src/api/authApi";

const validationSchema = Yup.object().shape({
  firstName: Yup.string().required("First Name is required"),
  lastName: Yup.string().required("Last Name is required"),
  phoneNumber: Yup.string()
    .matches(/^\d{6,15}$/, "Phone Number must be valid digits")
    .nullable(),
  email: Yup.string().email("Enter a valid email").required("Email is required"),
  signupCode: Yup.string()
    .required("Signup Code is required")
    .length(6, "Must be 6 characters"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Must be at least 6 characters"),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password")], "Passwords do not match"),
});

function CountryCodeDropdown({ selectedCode, onSelect, countries }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="country-code-btn"
        onClick={() => setIsOpen(true)}
      >
        {selectedCode}
        <span className="mi" style={{ fontSize: 16 }}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Select Country Code</h3>
              <button onClick={() => setIsOpen(false)}>
                <span className="mi">close</span>
              </button>
            </div>
            <div className="modal-scroll">
              {countries.map((item) => (
                <button
                  key={item._id}
                  className="modal-item"
                  onClick={() => {
                    onSelect("+" + item.CountryCode, item._id);
                    setIsOpen(false);
                  }}
                >
                  <span
                    style={{ fontWeight: 700, color: "#154360", width: 60 }}
                  >
                    +{item.CountryCode}
                  </span>
                  <span style={{ color: "#666", fontSize: 14 }}>
                    {item.CountryName}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [selectedCountryCode, setSelectedCountryCode] = useState("+91");
  const [selectedCountryId, setSelectedCountryId] = useState("default");
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [countryCodeError, setCountryCodeError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const formSubmitRef = useRef(null);

  useEffect(() => {
    fetchActiveCountries()
      .then(setCountries)
      .catch((e) => console.error("Error loading countries:", e));
  }, []);

  const onSubmit = async (values) => {
    if (!selectedCountryCode || selectedCountryCode === "+" || !selectedCountryId) {
      toast.error("Please select a country code");
      return;
    }

    try {
      setIsLoading(true);
      const verifyRes = await verifySignupCode(values.signupCode);
      if (!verifyRes.isOk) {
        toast.error(verifyRes.message || "Please enter a valid signup code");
        setIsLoading(false);
        return;
      }

      const payload = {
        firstName: values.firstName,
        lastName: values.lastName,
        emailId: values.email.toLowerCase(),
        password: values.password,
        contactNumber: values.phoneNumber,
        ParticipantCountryCode: selectedCountryCode,
        country: selectedCountryId,
        isMailVerified: false,
        isContactNumberVerified: false,
        IsActive: true,
        eventPartnerId: verifyRes.data.eventPartnerId,
        signupCode: values.signupCode,
      };

      const response = await handleSignup(payload);
      if (response.isOk) {
        toast.success("Signup Successful — Please check your email for verification.");
        router.push("/login");
      } else {
        toast.error(response.message || "Signup failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong during signup");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="auth-top" style={{ height: 180 }}>
          <button
            className="icon-btn"
            style={{ position: "absolute", top: 20, left: 20 }}
            onClick={() => router.push("/login")}
          >
            <span className="mi">chevron_left</span>
          </button>
          <img src="/HiIndia.png" alt="HiIndia Events" style={{ width: 220 }} />
        </div>

        <div className="auth-form-wrapper">
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>Create Account</h2>
          <p style={{ textAlign: "center", color: "#666", fontSize: 14, marginBottom: 10 }}>
            Join us by creating your account.
          </p>

          <Formik
            initialValues={{
              firstName: "",
              lastName: "",
              phoneNumber: "",
              email: "",
              signupCode: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldTouched,
              values,
              errors,
              touched,
            }) => {
              formSubmitRef.current = handleSubmit;
              return (
                <form onSubmit={(e) => e.preventDefault()}>
                  <label className="field-label">
                    First Name <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      placeholder="Enter First Name"
                      name="firstName"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.firstName}
                    />
                  </div>
                  {touched.firstName && errors.firstName && (
                    <div className="error-text">{errors.firstName}</div>
                  )}

                  <label className="field-label">
                    Last Name <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      placeholder="Enter Last Name"
                      name="lastName"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.lastName}
                    />
                  </div>
                  {touched.lastName && errors.lastName && (
                    <div className="error-text">{errors.lastName}</div>
                  )}

                  <label className="field-label">
                    Email <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      type="email"
                      placeholder="Enter Email Address"
                      name="email"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.email}
                    />
                  </div>
                  {touched.email && errors.email && (
                    <div className="error-text">{errors.email}</div>
                  )}

                  <label className="field-label">
                    Phone Number <span className="asterisk">*</span>
                  </label>
                  <div className="phone-row">
                    <CountryCodeDropdown
                      selectedCode={selectedCountryCode}
                      onSelect={(code, _id) => {
                        setSelectedCountryCode(code);
                        setSelectedCountryId(_id);
                        setCountryCodeError(null);
                      }}
                      countries={countries}
                    />
                    <div className="input-wrapper" style={{ flex: 1, marginBottom: 0 }}>
                      <input
                        placeholder="Phone Number"
                        inputMode="numeric"
                        maxLength={10}
                        name="phoneNumber"
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.phoneNumber}
                      />
                    </div>
                  </div>
                  {((touched.phoneNumber && errors.phoneNumber) ||
                    countryCodeError) && (
                    <div className="error-text">
                      {errors.phoneNumber || countryCodeError}
                    </div>
                  )}

                  <label className="field-label">
                    Signup Code <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      placeholder="Enter 6-character Code"
                      maxLength={6}
                      name="signupCode"
                      style={{ textTransform: "uppercase" }}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.signupCode}
                    />
                  </div>
                  {touched.signupCode && errors.signupCode && (
                    <div className="error-text">{errors.signupCode}</div>
                  )}

                  <label className="field-label">
                    Password <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter Password"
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
                  {touched.password && errors.password && (
                    <div className="error-text">{errors.password}</div>
                  )}

                  <label className="field-label">
                    Confirm Password <span className="asterisk">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm Password"
                      name="confirmPassword"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.confirmPassword}
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      <span className="mi" style={{ fontSize: 20 }}>
                        {showConfirmPassword ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <div className="error-text">{errors.confirmPassword}</div>
                  )}

                  <button
                    type="button"
                    className="primary-btn full"
                    disabled={isLoading}
                    onClick={() => {
                      Object.keys(values).forEach((field) =>
                        setFieldTouched(field, true)
                      );
                      if (
                        !selectedCountryCode ||
                        selectedCountryCode === "+" ||
                        !selectedCountryId
                      ) {
                        setCountryCodeError("Country code required");
                        return;
                      }
                      if (Object.keys(errors).length === 0) {
                        setModalVisible(true);
                      }
                    }}
                  >
                    {isLoading ? "Signing up..." : "Sign Up"}
                  </button>

                  <div className="auth-footer">
                    <span>Already have an account?&nbsp;</span>
                    <button type="button" onClick={() => router.push("/login")}>
                      Login
                    </button>
                  </div>
                </form>
              );
            }}
          </Formik>
        </div>
      </div>

      {modalVisible && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 340 }}>
            <div className="modal-body" style={{ textAlign: "center" }}>
              <p style={{ marginBottom: 20, fontSize: 15 }}>
                Please check your email to verify your account after signing up.
              </p>
              <button
                className="primary-btn"
                style={{ margin: "0 auto" }}
                onClick={() => {
                  setModalVisible(false);
                  setTimeout(() => formSubmitRef.current(), 100);
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
