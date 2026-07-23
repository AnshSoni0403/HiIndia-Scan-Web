"use client";

import toast from "react-hot-toast";
import { fetchEventsByPartner } from "../api/eventApi";

export const SCAN_DISABLED_MESSAGE =
  "Please scan on the day of the event. The event date has not started yet.";

/** Existing events without the field are treated as allowed. */
export const isScanAllowedForEvent = (event) => event?.allowScan !== false;

export const getPartnerIdForScan = (user, userType, selectedEventPartner) => {
  if (userType === "eventUser") {
    return (
      selectedEventPartner ||
      user?.eventPartnerId?._id ||
      user?.eventPartnerId ||
      null
    );
  }
  return user?._id || user || null;
};

/**
 * Returns true if scanning may proceed (at least one accessible event allows scan).
 * Shows a popup and returns false when all events have scanning disabled.
 */
export async function assertScanAllowedBeforeOpen({
  user,
  userType,
  selectedEventPartner,
}) {
  try {
    const partnerId = getPartnerIdForScan(user, userType, selectedEventPartner);
    if (!partnerId) {
      window.alert(SCAN_DISABLED_MESSAGE);
      return false;
    }

    const response = await fetchEventsByPartner({
      eventPartner_id: String(partnerId),
    });
    const events = response?.data || [];

    if (!events.length) {
      window.alert(SCAN_DISABLED_MESSAGE);
      return false;
    }

    const anyAllowed = events.some(isScanAllowedForEvent);
    if (!anyAllowed) {
      window.alert(SCAN_DISABLED_MESSAGE);
      return false;
    }

    return true;
  } catch (error) {
    console.error("assertScanAllowedBeforeOpen:", error);
    toast.error("Unable to verify scan permission. Please try again.");
    return false;
  }
}
