"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AuthGuard from "../../src/components/AuthGuard";
import { useAuthContext } from "../../src/context/AuthContext";
import {
  fetchEventsByPartner,
  fetchParticipants,
} from "../../src/api/participantApi";
import { formatFullDateTime } from "../../src/utils/date";

const entryTypes = [
  { label: "All", value: "All" },
  { label: "Scanned", value: "true" },
  { label: "Not Scanned", value: "false" },
];

const pageSizeOptions = [
  { label: "10 per page", value: "10" },
  { label: "20 per page", value: "20" },
  { label: "50 per page", value: "50" },
  { label: "All", value: "total" },
];

function ParticipantCard({ participant }) {
  const isScanned = Boolean(participant.registrationScan);
  return (
    <div className={`participant-card ${isScanned ? "scanned" : ""}`}>
      <div className="head">
        <span className="name">
          {participant?.firstName || ""} {participant?.lastName || ""}
        </span>
        <span
          className="status-pill"
          style={{ background: isScanned ? "#4CAF50" : "#FFA000" }}
        >
          <span className="mi" style={{ fontSize: 16 }}>
            {isScanned ? "check_circle" : "pending"}
          </span>
          {isScanned ? "Scanned" : "Not Scanned"}
        </span>
      </div>
      {isScanned && (
        <div className="scanned-at">
          <span className="mi" style={{ fontSize: 20 }}>
            schedule
          </span>
          Entered at :{" "}
          {formatFullDateTime(
            participant.registrationScanDetails?.[0]?.createdAt ||
              participant.scannedAt
          )}
        </div>
      )}
    </div>
  );
}

function CountCard({ title, count, color }) {
  return (
    <div className="count-card" style={{ background: color }}>
      <div className="t">{title}</div>
      <div className="n">{count ?? 0}</div>
    </div>
  );
}

function ParticipantsScreen() {
  const { user, userType, selectedEventPartner } = useAuthContext();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [totalCount, setTotalCount] = useState(0);
  const [scannedCount, setScannedCount] = useState(0);
  const [notScannedCount, setNotScannedCount] = useState(0);

  const [eventValue, setEventValue] = useState("");
  const [entryValue, setEntryValue] = useState("All");
  const [pageSize, setPageSize] = useState("10");

  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [noMoreData, setNoMoreData] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(true);

  const partnerId = useMemo(() => {
    return userType === "eventUser"
      ? selectedEventPartner
      : user?._id || user;
  }, [userType, selectedEventPartner, user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!partnerId) return;
    (async () => {
      try {
        const eventsList = await fetchEventsByPartner(partnerId);
        setEvents(
          (eventsList.data || []).map((event) => ({
            label: event.exhibitionEventName,
            value: event._id,
          }))
        );
      } catch (error) {
        console.error("Error fetching events:", error);
        toast.error("Failed to fetch events.");
      }
    })();
  }, [partnerId]);

  const buildPayload = useCallback(
    (skip, perPage) => {
      const payload = {
        skip,
        per_page: perPage,
        match: debouncedSearch,
        IsActive: true,
        eventPartner: partnerId,
      };
      if (eventValue) payload.exhibitionId = eventValue;
      if (entryValue !== "All") payload.isScanned = entryValue === "true";
      return payload;
    },
    [debouncedSearch, partnerId, eventValue, entryValue]
  );

  const fetchCounts = useCallback(async () => {
    try {
      const totalResponse = await fetchParticipants(buildPayload(0, 1));
      setTotalCount(totalResponse.totalCount);
      setScannedCount(totalResponse.scannedCount);
      setNotScannedCount(totalResponse.notScannedCount);
    } catch (error) {
      console.error("Error fetching counts:", error);
    }
  }, [buildPayload]);

  const fetchParticipantsList = useCallback(
    async (page = 1) => {
      if (!eventValue) return;

      const currentPageSize =
        pageSize === "total"
          ? totalCount > 0
            ? totalCount
            : 10000
          : Number(pageSize);
      const skipValue = (page - 1) * currentPageSize;

      if (page === 1) {
        setLoading(true);
        setNoMoreData(false);
        setParticipants([]);
      } else {
        setIsFetchingMore(true);
      }

      try {
        const response = await fetchParticipants(
          buildPayload(
            skipValue,
            pageSize === "total" ? "total" : currentPageSize
          )
        );
        const fetchedData = response.data || [];

        setParticipants((prev) =>
          page === 1 ? fetchedData : [...prev, ...fetchedData]
        );

        const noMore =
          fetchedData.length < currentPageSize ||
          skipValue + fetchedData.length >= response.totalCount;
        setNoMoreData(noMore);
      } catch (error) {
        console.error("Error fetching participants:", error);
        setNoMoreData(true);
      } finally {
        page === 1 ? setLoading(false) : setIsFetchingMore(false);
      }
    },
    [eventValue, pageSize, totalCount, buildPayload]
  );

  useEffect(() => {
    setCurrentPage(1);
    setNoMoreData(false);

    if (eventValue) {
      fetchCounts();
      fetchParticipantsList(1);
    } else {
      setTotalCount(0);
      setScannedCount(0);
      setNotScannedCount(0);
      setParticipants([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventValue, entryValue, debouncedSearch, pageSize, partnerId]);

  const loadNextPage = () => {
    if (loading || isFetchingMore || noMoreData || pageSize === "total") return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchParticipantsList(nextPage);
  };

  const clearFilters = () => {
    setEventValue("");
    setEntryValue("All");
    setSearchQuery("");
    setPageSize("10");
  };

  const selectedEventLabel =
    events.find((event) => event.value === eventValue)?.label || "Participants";

  const userEmail = (user?.email || user?.Email || user?.emailId || "").toLowerCase();
  const isHiIndiaLive = userEmail === "hiindialive@gmail.com";

  if (!isHiIndiaLive) {
    return (
      <div className="gradient-bg">
        <div className="page" style={{ textAlign: "center", padding: "60px 20px" }}>
          <span className="mi" style={{ fontSize: 64, color: "#FFA000" }}>lock</span>
          <h2 style={{ color: "#fff", marginTop: 16 }}>Access Denied</h2>
          <p style={{ color: "#aaa", marginTop: 8 }}>Only authorized users can view participant scan counts.</p>
          <button
            onClick={() => router.push("/")}
            style={{ marginTop: 24, padding: "10px 24px", background: "#007BFF", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 16 }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="screen-header">
          <button className="icon-btn" onClick={() => router.push("/")}>
            <span className="mi">arrow_back_ios_new</span>
          </button>
          <h1
            style={{
              textAlign: "center",
              fontSize: 20,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {eventValue ? selectedEventLabel : "Participants"}
          </h1>
          <button
            className="icon-btn"
            onClick={() => setFiltersVisible(!filtersVisible)}
            title="Toggle filters"
          >
            <span className="mi">tune</span>
          </button>
        </div>

        <div className="white-sheet">
          <div className="filters-panel">
            {filtersVisible ? (
              <>
                <div className="search-row">
                  <span className="mi search-row-icon">search</span>
                  <input
                    className="text-input search-input"
                    placeholder="Search by participant name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setSearchQuery("")}
                      title="Clear search"
                    >
                      <span className="mi">close</span>
                    </button>
                  ) : null}
                </div>

                <select
                  className="select-input"
                  value={eventValue}
                  onChange={(e) => setEventValue(e.target.value)}
                >
                  <option value="">Select Event</option>
                  {events.map((ev) => (
                    <option key={ev.value} value={ev.value}>
                      {ev.label}
                    </option>
                  ))}
                </select>

                <select
                  className="select-input"
                  value={entryValue}
                  onChange={(e) => setEntryValue(e.target.value)}
                >
                  {entryTypes.map((et) => (
                    <option key={et.value} value={et.value}>
                      {et.label}
                    </option>
                  ))}
                </select>

                <select
                  className="select-input"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                >
                  {pageSizeOptions.map((ps) => (
                    <option key={ps.value} value={ps.value}>
                      {ps.label}
                    </option>
                  ))}
                </select>

                <div className="counts-row">
                  <CountCard title="Total" count={totalCount} color="#1A5276" />
                  <CountCard title="Scanned" count={scannedCount} color="#4CAF50" />
                  <CountCard
                    title="Not Scan"
                    count={notScannedCount}
                    color="#FFA000"
                  />
                </div>

                <div className="clear-filters">
                  <button onClick={clearFilters}>
                    <span className="mi" style={{ fontSize: 18 }}>
                      clear_all
                    </span>
                    Clear Filters
                  </button>
                </div>
              </>
            ) : (
              <div className="search-row">
                <span className="mi search-row-icon">search</span>
                <input
                  className="text-input search-input"
                  placeholder="Search by participant name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setSearchQuery("")}
                    title="Clear search"
                  >
                    <span className="mi">close</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>

          <div className="participant-list">
            {loading ? (
              <div className="center-info" style={{ color: "#1a5276" }}>
                <div className="spinner dark" />
                <span>Loading participants...</span>
              </div>
            ) : !eventValue ? (
              <div className="center-info" style={{ color: "#1a5276" }}>
                <span className="mi" style={{ fontSize: 56 }}>
                  event_note
                </span>
                <span>Please select filters to view participants</span>
              </div>
            ) : participants.length === 0 ? (
              <div className="center-info" style={{ color: "#1a5276" }}>
                <span className="mi" style={{ fontSize: 56 }}>
                  people_outline
                </span>
                <span>No participants found</span>
              </div>
            ) : (
              <>
                {participants.map((item, index) => (
                  <ParticipantCard
                    key={item?._id || `participant-${index}`}
                    participant={item}
                  />
                ))}
                {pageSize !== "total" &&
                  (isFetchingMore ? (
                    <div className="footer-actions">
                      <div className="spinner small dark" style={{ margin: "0 auto" }} />
                    </div>
                  ) : !noMoreData ? (
                    <div className="footer-actions">
                      <button className="view-more-btn" onClick={loadNextPage}>
                        View More
                      </button>
                    </div>
                  ) : (
                    <div className="footer-note">
                      No more participants to load
                    </div>
                  ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ParticipantsPage() {
  return (
    <AuthGuard>
      <ParticipantsScreen />
    </AuthGuard>
  );
}
