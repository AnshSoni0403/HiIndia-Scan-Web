"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  fetchEventPartnerDetails,
  fetchEventUserDetails,
} from "../api/adminApi";

export const AuthContext = createContext();
export const useAuthContext = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [selectedEventPartner, setSelectedEventPartner] = useState(null);
  const [userType, setUserType] = useState("");
  const [mainLoading, setmainLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    setmainLoading(true);
    setError(null);
    try {
      const _id = localStorage.getItem("_id");
      const role = localStorage.getItem("role");
      const token = localStorage.getItem("token");

      if (_id && token) {
        setUserType(role);
        const eventPartner = localStorage.getItem("selectedEventPartner");

        if (role === "eventUser") {
          const data = await fetchEventUserDetails(_id, token);
          setSelectedEventPartner(eventPartner);
          setUser(data.data || data);
          setIsAuthenticated(true);
        } else if (role === "eventPartner") {
          const data = await fetchEventPartnerDetails(_id, token);
          setUser(data.data || data);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setError(error.message || "Failed to fetch user details.");
    } finally {
      setmainLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("_id");
    localStorage.removeItem("role");
    localStorage.removeItem("selectedEventPartner");
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUser(null);
    setError(null);
    setSelectedEventPartner(null);
    setUserType("");
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        loading,
        setLoading,
        setUser,
        fetchUser,
        logout,
        user,
        error,
        selectedEventPartner,
        setSelectedEventPartner,
        userType,
        setUserType,
        mainLoading,
        setmainLoading,
        setIsAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
