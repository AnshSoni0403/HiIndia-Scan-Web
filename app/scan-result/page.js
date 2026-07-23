"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AuthGuard from "../../src/components/AuthGuard";
import { useAuthContext } from "../../src/context/AuthContext";
import {
  fetchParticipantDetail,
  markParticipantEntered,
  removeParticipantScan,
} from "../../src/api/eventApi";
import { formatFullDateTime } from "../../src/utils/date";

const BEEP_URL = "https://server.hiindiaevents.com/uploads/beep.mp3";

function ScanResultScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const data = searchParams.get("data");
  const { user, userType } = useAuthContext();

  const [isLoading, setIsLoading] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);
  const [eventDetails, setEventDetails] = useState(null);
  const [processingSession, setProcessingSession] = useState(null);
  const [participantData, setParticipantData] = useState(null);
  const [invalidQR, setInvalidQR] = useState(false);
  const [accessDenied, setAccessDenied] = useState("");
  const audioRef = useRef(null);

  const playBeepSound = () => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(BEEP_URL);
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    } catch (e) {
      console.log("Error playing beep:", e);
    }
  };

  const handleInvalidQR = () => {
    setInvalidQR(true);
    setIsLoading(false);
  };

  const fetchDetails = async (identifier, suppressBeep = false) => {
    try {
      setIsLoading(true);
      const fetchedData = await fetchParticipantDetail(identifier);

      if (!fetchedData || !fetchedData.data) {
        handleInvalidQR();
        return;
      }
      if (!fetchedData.data.firstName && !fetchedData.data.lastName) {
        handleInvalidQR();
        return;
      }

      // --- Access control (same rules as the mobile app) ---
      const scannedExhibitionId = String(
        fetchedData.data.exhibitionId?._id || fetchedData.data.exhibitionId || ""
      );

      if (userType === "eventUser") {
        const allowedEvents = (user?.events || []).map((e) =>
          String(e?._id || e || "")
        );
        const scannedPartnerId = String(
          fetchedData.data.exhibitionId?.eventPartnerId?._id ||
            fetchedData.data.exhibitionId?.eventPartnerId ||
            ""
        );
        const userPartnerId = String(
          user?.eventPartnerId?._id || user?.eventPartnerId || ""
        );

        if (scannedExhibitionId && !allowedEvents.includes(scannedExhibitionId)) {
          if (
            !(scannedPartnerId && userPartnerId && scannedPartnerId === userPartnerId)
          ) {
            playBeepSound();
            setAccessDenied(
              "You are not authorized to scan participants for this event."
            );
            setIsLoading(false);
            return;
          }
        }
      } else if (userType === "eventPartner") {
        const scannedPartnerId = String(
          fetchedData.data.exhibitionId?.eventPartnerId?._id ||
            fetchedData.data.exhibitionId?.eventPartnerId ||
            ""
        );
        const currentPartnerId = String(user?._id || "");
        if (
          scannedPartnerId &&
          currentPartnerId &&
          scannedPartnerId !== currentPartnerId
        ) {
          playBeepSound();
          setAccessDenied("This participant belongs to another event partner.");
          setIsLoading(false);
          return;
        }
      }

      setParticipantData(fetchedData);

      if (fetchedData.data.exhibitionId) {
        const exhibition = fetchedData.data.exhibitionId;
        setEventDetails(exhibition);

        // --- Event end-date check ---
        const now = new Date();
        const eventEnd = exhibition.endTime ? new Date(exhibition.endTime) : null;
        if (eventEnd && now > eventEnd) {
          playBeepSound();
          setAccessDenied(
            "Scanning is no longer allowed as this event has already ended."
          );
          setIsLoading(false);
          return;
        }

        // --- Allow Scan toggle (Event Partner) ---
        if (exhibition.allowScan === false) {
          playBeepSound();
          setAccessDenied(
            "Please scan on the day of the event. The event date has not started yet."
          );
          setIsLoading(false);
          return;
        }
      } else {
        handleInvalidQR();
        return;
      }

      setIsLoading(false);

      // Duplicate scan detection
      const isAlreadyEntered = !!fetchedData.data.registrationScan;
      const tickets = fetchedData.data.tickets || [];
      const allTicketsScanned =
        tickets.length > 0 && tickets.every((ticket) => ticket.isScanned);

      if (!suppressBeep && (isAlreadyEntered || allTicketsScanned)) {
        playBeepSound();
        toast.error("Already Entered — this QR code has already been checked in.", {
          duration: 4000,
        });
      }
    } catch (error) {
      console.error("Error in fetchDetails:", error);
      handleInvalidQR();
    }
  };

  useEffect(() => {
    if (data) {
      fetchDetails(data);
    } else {
      handleInvalidQR();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const handleEnterParticipant = async (ticketId = null) => {
    if (!eventDetails) return;

    const ticket = ticketId
      ? (participantData?.data?.tickets || []).find((t) => t._id === ticketId)
      : null;

    const isCurrentlyScanned = ticket ? ticket.isScanned : eventDetails.isScanned;
    const action = isCurrentlyScanned ? "Remove Scan" : "Check In";
    const message = isCurrentlyScanned
      ? "Are you sure you want to remove this scan entry? This will allow the participant to be scanned again."
      : "Do you want to manually check in this participant?";

    if (!window.confirm(`${action}\n\n${message}`)) return;

    try {
      setProcessingSession(ticketId || "primary");
      let res;
      if (isCurrentlyScanned) {
        res = await removeParticipantScan(
          participantData.data._id,
          eventDetails._id,
          ticketId
        );
      } else {
        res = await markParticipantEntered(
          participantData.data._id,
          eventDetails._id,
          ticketId
        );
      }

      if (res && res.isOk) {
        await fetchDetails(data, true);
        setShowAnimation(true);
        setTimeout(() => setShowAnimation(false), 2000);
      }
    } catch (error) {
      console.error(error);
      toast.error(`Failed to ${action.toLowerCase()}. Please try again.`);
    } finally {
      setProcessingSession(null);
    }
  };

  const renderTickets = () => {
    const tickets = participantData?.data?.tickets || [];
    if (tickets.length === 0) return null;

    return (
      <div style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
          Tickets / Seats ({tickets.length})
        </h3>
        {tickets.map((ticket, index) => {
          const isScanned = ticket.isScanned;
          return (
            <div
              key={ticket._id}
              className={`ticket-card ${isScanned ? "scanned" : ""}`}
            >
              <div>
                <div className="tname">{ticket.name || `Seat ${index + 1}`}</div>
                <div className="ttype">
                  {ticket.TicketType?.TicketType || ticket.ticketCategory}
                </div>
              </div>
              {processingSession === ticket._id ? (
                <div className="spinner small" />
              ) : (
                <button
                  className={`pill-btn ${isScanned ? "btn-green" : "btn-amber"}`}
                  onClick={() => handleEnterParticipant(ticket._id)}
                >
                  {isScanned ? "Entered ✓" : "Check In"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const isNotEntered =
    !participantData?.data?.registrationScan ||
    participantData?.data?.registrationScan === null;

  const rawOrderId =
    participantData?.data?.orderId ||
    participantData?.data?.tickets?.[0]?.orderId ||
    data ||
    "N/A";
  const orderId =
    typeof rawOrderId === "string" && rawOrderId.includes("/")
      ? rawOrderId.split("/").pop()
      : rawOrderId;

  const amountRaw =
    participantData?.data?.ticketPrice ??
    participantData?.data?.tickets?.[0]?.afterDiscountTotal ??
    participantData?.data?.tickets?.[0]?.total;
  const amount =
    amountRaw === "Free" || amountRaw === 0
      ? "Free"
      : amountRaw === undefined || amountRaw === null
        ? "N/A"
        : `$${amountRaw}`;

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="screen-header">
          <h1>Participant Details</h1>
        </div>

        {isLoading ? (
          <div className="center-info">
            <div className="spinner" />
            <span>Loading Details...</span>
          </div>
        ) : accessDenied ? (
          <div className="center-info" style={{ flex: 1 }}>
            <span className="mi" style={{ fontSize: 80, color: "#FF5252" }}>
              block
            </span>
            <span style={{ fontSize: 22, fontWeight: 700 }}>Access Denied</span>
            <span style={{ color: "#ccc" }}>{accessDenied}</span>
            <button
              className="view-more-btn"
              style={{ marginTop: 16 }}
              onClick={() => router.push("/scanner")}
            >
              Scan Again
            </button>
          </div>
        ) : invalidQR ? (
          <div className="center-info" style={{ flex: 1 }}>
            <span className="mi" style={{ fontSize: 80, color: "#FFA000" }}>
              error_outline
            </span>
            <span style={{ fontSize: 22, fontWeight: 700 }}>Invalid QR Code</span>
            <span style={{ color: "#ccc" }}>
              Please try scanning a valid QR code
            </span>
            <button
              className="view-more-btn"
              style={{ marginTop: 16, background: "#0E7AFE" }}
              onClick={() => router.push("/scanner")}
            >
              Scan Again
            </button>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, padding: "0 20px" }}>
              <div className="result-card">
                <div className="badge-row">
                  <span
                    className="status-pill"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      color: isNotEntered ? "#FFA000" : "#4CAF50",
                      fontSize: 14,
                      padding: "6px 12px",
                    }}
                  >
                    <span className="mi" style={{ fontSize: 16 }}>
                      {isNotEntered ? "pending" : "check_circle"}
                    </span>
                    {isNotEntered ? "Not Entered" : "Checked In"}
                  </span>
                </div>

                <div className="result-info">
                  <div className="item">
                    <span className="mi" style={{ fontSize: 20 }}>
                      person
                    </span>
                    <span className="big">
                      {participantData?.data?.firstName || ""}{" "}
                      {participantData?.data?.lastName || ""}
                    </span>
                  </div>
                  <div className="item">
                    <span className="mi" style={{ fontSize: 20 }}>
                      event_note
                    </span>
                    <span>Order ID: {orderId}</span>
                  </div>
                  <div className="item">
                    <span className="mi" style={{ fontSize: 20 }}>
                      event
                    </span>
                    <span>
                      Event: {eventDetails?.exhibitionEventName || "N/A"}
                    </span>
                  </div>
                  <div className="item">
                    <span className="mi" style={{ fontSize: 20 }}>
                      payments
                    </span>
                    <span>Amount: {amount}</span>
                  </div>
                  {!!eventDetails?.address && eventDetails.address !== "N/A" && (
                    <div className="item">
                      <span className="mi" style={{ fontSize: 20 }}>
                        room
                      </span>
                      <span>{eventDetails.address}</span>
                    </div>
                  )}
                  {!!participantData?.data?.registrationScan?.createdAt && (
                    <div className="item">
                      <span className="mi" style={{ fontSize: 20 }}>
                        schedule
                      </span>
                      <span>
                        Entered at :{" "}
                        {formatFullDateTime(
                          participantData?.data?.registrationScan?.createdAt
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {renderTickets()}

              {!eventDetails?.isScanned &&
                (!participantData?.data?.tickets ||
                  participantData?.data?.tickets.length <= 1) &&
                (showAnimation ? (
                  <div className="success-anim">
                    <span className="mi">check_circle</span>
                    Check-in Successful!
                  </div>
                ) : (
                  <button
                    className="check-in-btn"
                    onClick={() =>
                      handleEnterParticipant(
                        participantData?.data?.tickets?.[0]?._id
                      )
                    }
                    disabled={processingSession === "primary"}
                  >
                    <span className="mi">how_to_reg</span>
                    {processingSession === "primary"
                      ? "Processing..."
                      : "Check In Participant"}
                  </button>
                ))}

              <div style={{ height: 30 }} />
            </div>

            <div className="bottom-bar">
              <button onClick={() => router.push("/scanner")}>
                <span className="mi">qr_code_scanner</span>
                Scan Next
              </button>
              <button className="home" onClick={() => router.push("/")}>
                <span className="mi">home</span>
                Home
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ScanResultPage() {
  return (
    <AuthGuard>
      <Suspense
        fallback={
          <div className="loading-screen">
            <div className="spinner" />
          </div>
        }
      >
        <ScanResultScreen />
      </Suspense>
    </AuthGuard>
  );
}
