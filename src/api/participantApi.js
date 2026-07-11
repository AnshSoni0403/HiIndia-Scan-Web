import axios from "axios";
import toast from "react-hot-toast";
import { API_BASE_URL, getToken } from "./config";

export const fetchEventsByPartner = async (id) => {
  try {
    const token = getToken();
    const response = await axios.get(
      `${API_BASE_URL}/auth/get/listExhibitionByEventPartner/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching events:", error);
    toast.error(error.response?.data?.message || "Unable to fetch events.");
    throw error;
  }
};

export const fetchParticipants = async (payload) => {
  try {
    const perPage =
      payload.per_page === "total"
        ? 10000
        : Math.min(Math.max(10, payload.per_page), 1000);

    const requestPayload = {
      ...payload,
      skip: payload.skip || 0,
      per_page: perPage,
      sorton: "createdAt",
      sortdir: "desc",
      isActive: true,
    };

    const response = await axios.post(
      `${API_BASE_URL}/auth/participant/RegistrationScanCount`,
      requestPayload
    );

    const responseData = response?.data || {};

    return {
      data: responseData.data || [],
      scannedCount: responseData.scannedCount || 0,
      notScannedCount: responseData.notScannedCount,
      totalCount: responseData.totalParticipants,
      totalPages: Math.ceil((responseData.totalParticipants || 0) / perPage),
    };
  } catch (error) {
    console.error("Error fetching participants:", error);
    toast.error(error.response?.data?.message || "Unable to fetch participants.");
    throw error;
  }
};

export const updateParticipantScanStatus = async (participantId, isScanned) => {
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/auth/patch/EventRegisterScan/${participantId}`,
      { isScanned }
    );

    if (response.data?.message?.includes("Ticket Scanned successfully")) {
      toast.success("Ticket scanned successfully.");
      return response.data;
    }
    if (response.data && response.data.success) {
      toast.success("Scan status updated successfully.");
      return response.data;
    }
    throw new Error(response.data?.message || "Update failed");
  } catch (error) {
    if (error.message?.includes("Ticket Scanned successfully")) {
      toast.success("Ticket scanned successfully.");
      return { success: true, message: error.message };
    }
    console.error("Error updating scan status:", error);
    toast.error(error.response?.data?.message || "Unable to update scan status.");
    throw error;
  }
};
