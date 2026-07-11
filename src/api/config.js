export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://server.hiindiaevents.com/api";

export const IMAGE_BASE_URL = API_BASE_URL.replace("/api", "");

export const getToken = () =>
  typeof window !== "undefined" ? localStorage.getItem("token") : null;
