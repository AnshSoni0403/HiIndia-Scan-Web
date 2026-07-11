"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AuthGuard from "../../src/components/AuthGuard";
import { useAuthContext } from "../../src/context/AuthContext";
import { fetchEventsByPartner } from "../../src/api/eventApi";
import { IMAGE_BASE_URL } from "../../src/api/config";
import { formatDateRange } from "../../src/utils/date";

function EventImage({ eventImage }) {
  const src =
    eventImage && eventImage !== "null"
      ? `${IMAGE_BASE_URL}/${eventImage}`
      : "/placeholder.jpg";
  return (
    <img
      className="event-image"
      src={src}
      alt=""
      onError={(e) => {
        e.currentTarget.src = "/placeholder.jpg";
      }}
    />
  );
}

function EventsScreen() {
  const { user, userType, selectedEventPartner } = useAuthContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    const fetchEvents = async () => {
      setLoading(true);
      const partnerId =
        userType === "eventUser" ? selectedEventPartner : user?._id || user;
      try {
        const payload = {
          skip: 0,
          per_page: 10,
          match: "",
          IsActive: true,
          eventPartner_id: partnerId,
        };
        const response = await fetchEventsByPartner(payload);
        setEvents(response.data || []);
      } catch (err) {
        console.error("Error fetching events:", err);
        toast.error("Failed to fetch events. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [user, userType, selectedEventPartner]);

  const handleShare = async (event) => {
    const dateRange = formatDateRange(event.startTime, event.endTime);
    const message = `✨ *${event?.exhibitionEventName}* ✨
📅 *Date & Time:* ${dateRange}
📍 *Location:* ${event.address}
🗺️ *Google Maps:* ${event.locationLink}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: event.exhibitionEventName, text: message });
      } else {
        await navigator.clipboard.writeText(message);
        toast.success("Event details copied to clipboard");
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.error("Error sharing event:", error);
        toast.error("Unable to share the event. Please try again.");
      }
    }
  };

  const openDetails = (event) => {
    sessionStorage.setItem("selectedEvent", JSON.stringify(event));
    router.push("/events/details");
  };

  const openManageUsers = (event) => {
    sessionStorage.setItem("selectedEvent", JSON.stringify(event));
    router.push("/events/users");
  };

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="screen-header">
          <button className="icon-btn" onClick={() => router.push("/")}>
            <span className="mi">arrow_back_ios_new</span>
          </button>
          <h1>Events</h1>
        </div>

        {loading ? (
          <div className="center-info">
            <div className="spinner" />
            <span>Loading events...</span>
          </div>
        ) : events.length === 0 ? (
          <div className="center-info">
            <span className="mi" style={{ fontSize: 56 }}>
              event_busy
            </span>
            <span>No events found</span>
          </div>
        ) : (
          <div className="list-container">
            {events.map((item) => (
              <div className="event-card" key={item._id}>
                <EventImage eventImage={item.images && item.images[0]} />
                <div className="event-content">
                  <h3>{item.exhibitionEventName}</h3>
                  <div className="event-info">
                    <div className="row">
                      <span className="mi" style={{ fontSize: 20 }}>
                        event
                      </span>
                      <span>{formatDateRange(item.startTime, item.endTime)}</span>
                    </div>
                    <div className="row">
                      <span className="mi" style={{ fontSize: 20 }}>
                        location_on
                      </span>
                      <a
                        href={item.locationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.address}
                      </a>
                    </div>
                  </div>
                  <div className="event-buttons">
                    <button className="btn-green" onClick={() => handleShare(item)}>
                      <span className="mi" style={{ fontSize: 20 }}>
                        share
                      </span>
                      Share
                    </button>
                    <button className="btn-blue" onClick={() => openDetails(item)}>
                      <span className="mi" style={{ fontSize: 20 }}>
                        info
                      </span>
                      Details
                    </button>
                    {userType === "eventPartner" && (
                      <button
                        className="btn-purple"
                        onClick={() => openManageUsers(item)}
                      >
                        <span className="mi" style={{ fontSize: 20 }}>
                          people
                        </span>
                        Users
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <AuthGuard>
      <EventsScreen />
    </AuthGuard>
  );
}
