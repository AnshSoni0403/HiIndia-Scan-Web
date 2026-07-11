import axios from "axios";
import toast from "react-hot-toast";
import { API_BASE_URL, getToken } from "./config";

export const fetchEventPartners = async () => {
  const token = getToken();
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/list/eventpartner`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching event partners:", error);
    toast.error("Unable to fetch event partners. Please try again.");
    throw new Error("Unable to fetch event partners.");
  }
};

export const eventPartnerLogin = async (email, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/eventPartnerLogin`, {
      Email: email,
      Password: password,
    });
    if (response.data.isOk) {
      toast.success("Login Successful — Welcome back, Event Partner!");
    } else {
      toast.error("Login Failed: Invalid email or password.");
    }
    return response.data;
  } catch (error) {
    console.error("Error logging in Event Partner:", error);
    toast.error(error.response?.data?.message || "Invalid email or password.");
    throw new Error(error.response?.data?.message || "Login failed.");
  }
};

export const eventUserLogin = async (email, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login/scanUser`, {
      email,
      password,
    });

    if (response.data.isOk) {
      localStorage.setItem("role", "eventUser");
      if (response.data.data.user.eventPartnerId) {
        localStorage.setItem(
          "selectedEventPartner",
          response.data.data.user.eventPartnerId
        );
      }
      toast.success("Login Successful — Welcome back, Event User!");
    } else {
      toast.error(response.data.message || "Invalid email or password.");
    }

    return response.data;
  } catch (error) {
    console.error("Error logging in Event User:", error);
    toast.error(error.response?.data?.message || "Invalid email or password.");
    throw new Error(error.response?.data?.message || "Login failed.");
  }
};

export const fetchEventUserDetails = async (userId, token) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/get/scanUser/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching Event User details:", error);
    throw new Error(
      error.response?.data?.message || "Unable to fetch user details."
    );
  }
};

export const fetchEventPartnerDetails = async (partnerId, token) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/auth/get/eventpartner/${partnerId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching Event Partner details:", error);
    throw new Error(
      error.response?.data?.message || "Unable to fetch partner details."
    );
  }
};

export const addScanUser = async (userData) => {
  try {
    const token = getToken();
    const response = await axios.post(`${API_BASE_URL}/auth/create/scanUser`, userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error adding Scan User:", error);
    throw error;
  }
};

export const fetchScanUsersByEvent = async (eventId) => {
  try {
    const token = getToken();
    const response = await axios.get(
      `${API_BASE_URL}/auth/list/scanUsersByEvent/${eventId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching Scan Users for event:", error);
    throw error;
  }
};
