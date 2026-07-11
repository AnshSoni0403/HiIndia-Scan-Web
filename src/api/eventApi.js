import axios from "axios";
import toast from "react-hot-toast";
import { API_BASE_URL, getToken } from "./config";

const handleApiError = (error, defaultMessage) => {
  const errorMessage = error.response?.data?.message || defaultMessage;
  toast.error(errorMessage);
  throw new Error(errorMessage);
};

export const fetchEventDetails = async (eventId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/auth/get/EventRegister/${eventId}`
    );
    if (!response.data || response.status !== 200) {
      throw new Error("Invalid response format or no data received.");
    }
    return response.data;
  } catch (error) {
    console.error("Fetch Event API error:", error);
    handleApiError(error, "Unable to fetch event details.");
  }
};

export const markParticipantEntered = async (
  participantId,
  exhibitionId,
  eventRegisterId = null
) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/create/createRegistrationScan`,
      { participantId, exhibitionId, eventRegisterId }
    );
    if (!response.data || response.status !== 200) {
      throw new Error("Failed to mark participant as entered.");
    }
    toast.success("Participant has been successfully entered.");
    return response.data;
  } catch (error) {
    console.error("Enter Participant API error:", error);
    handleApiError(error, "Unable to mark participant as entered.");
  }
};

export const removeParticipantScan = async (
  participantId,
  exhibitionId,
  eventRegisterId = null
) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/remove/removeRegistrationScan`,
      { participantId, exhibitionId, eventRegisterId }
    );
    if (!response.data || response.status !== 200) {
      throw new Error("Failed to remove participant scan.");
    }
    toast.success("Participant status has been reverted to Not Scanned.");
    return response.data;
  } catch (error) {
    console.error("Remove Participant Scan API error:", error);
    handleApiError(error, "Unable to remove participant scan.");
  }
};

export const fetchEventsByPartner = async (id) => {
  try {
    const token = getToken();
    const response = await axios.get(
      `${API_BASE_URL}/auth/get/listExhibitionByEventPartner/${id.eventPartner_id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching events:", error);
    toast.error(error.response?.data?.message || "Unable to fetch events.");
    throw error;
  }
};

export const markSessionScanned = async (participantId, exhibitionSessionId) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/create/createSessionScan`,
      { participantId, exhibitionSessionId }
    );
    if (!response.data || response.status !== 200) {
      throw new Error("Failed to mark session as scanned.");
    }
    toast.success("Session has been successfully marked as scanned.");
    return response.data;
  } catch (error) {
    console.error("Mark Session API error:", error);
    handleApiError(error, "Unable to mark session as scanned.");
  }
};

export const fetchSessionByExhibitionParticipant = async (
  exhibitionId,
  participantId
) => {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/auth/get/listEventSessionByExhibition/${exhibitionId}`,
      { participantId }
    );
    return res.data;
  } catch (error) {
    console.error(error);
    handleApiError(error, "Unable to fetch session by exhibition.");
  }
};

export const fetchSessionByExhibition = async (exhibitionId) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/auth/get/listEventSessionByExhibition/${exhibitionId}`
    );
    return res.data;
  } catch (error) {
    console.error(error);
    handleApiError(error, "Unable to fetch session by exhibition.");
  }
};

export const fetchParticipantDetail = async (data) => {
  try {
    const encodedData = encodeURIComponent(data);
    const res = await axios.get(
      `${API_BASE_URL}/auth/participant/forScan?data=${encodedData}`
    );
    if (!res.data || !res.data.data) {
      throw new Error(res.data?.message || "Failed to fetch participant details");
    }
    return res.data;
  } catch (error) {
    console.error("Error in fetchParticipantDetail:", error);
    toast.error("Participant not found");
    throw error;
  }
};
