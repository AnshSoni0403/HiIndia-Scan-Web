"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../../src/components/AuthGuard";
import { IMAGE_BASE_URL } from "../../../src/api/config";
import { formatDateRange } from "../../../src/utils/date";

function ViewEventDetails() {
  const router = useRouter();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("selectedEvent");
    if (stored) {
      setEvent(JSON.parse(stored));
    } else {
      router.replace("/events");
    }
  }, [router]);

  if (!event) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  const imageSrc =
    event.images && event.images[0] && event.images[0] !== "null"
      ? `${IMAGE_BASE_URL}/${event.images[0]}`
      : "/placeholder.jpg";

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="screen-header">
          <button className="icon-btn" onClick={() => router.back()}>
            <span className="mi">arrow_back_ios_new</span>
          </button>
          <h1 style={{ fontSize: 20 }}>{event.exhibitionEventName}</h1>
        </div>

        <img
          className="event-image"
          src={imageSrc}
          alt=""
          onError={(e) => {
            e.currentTarget.src = "/placeholder.jpg";
          }}
        />

        <div style={{ padding: 20 }}>
          <div className="result-card">
            <div className="result-info">
              <div className="item">
                <span className="mi">event</span>
                <span style={{ fontSize: 16 }}>
                  {formatDateRange(event.startTime, event.endTime)}
                </span>
              </div>
            </div>
          </div>

          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 15 }}>
            Location
          </h3>
          <a
            href={event.locationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="result-card"
            style={{ display: "flex", alignItems: "center", gap: 15 }}
          >
            <span
              className="mi"
              style={{
                background: "rgba(255,255,255,0.15)",
                borderRadius: "50%",
                padding: 10,
              }}
            >
              location_on
            </span>
            <span style={{ flex: 1, fontSize: 16, fontWeight: 500 }}>
              {event.address}
            </span>
            <span className="mi" style={{ fontSize: 20 }}>
              open_in_new
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function EventDetailsPage() {
  return (
    <AuthGuard>
      <ViewEventDetails />
    </AuthGuard>
  );
}
