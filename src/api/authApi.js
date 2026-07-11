import axios from "axios";
import toast from "react-hot-toast";
import { API_BASE_URL } from "./config";

export const handleSignup = async (values) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/create/scanUser`, values, {
      validateStatus: () => true,
    });
    if (res.data.isOk) {
      toast.success("Signup Successful — Account created successfully");
    }
    return res.data;
  } catch (error) {
    console.error("[handleSignup] Error during signup:", error);
    toast.error("Signup Error: Something went wrong. Please try again.");
    throw error;
  }
};

export const fetchActiveCountries = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/auth/location/activeCountries`);
    return res.data;
  } catch (error) {
    console.error("[fetchActiveCountries] Error:", error);
    toast.error("Unable to fetch country codes.");
    throw error;
  }
};

export const verifySignupCode = async (signupCode) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/eventScan/verify`, { signupCode });
    return res.data;
  } catch (error) {
    if (error.response && error.response.data) {
      return error.response.data;
    }
    throw error;
  }
};
