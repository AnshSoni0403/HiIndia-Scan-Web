"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "../src/context/AuthContext";
import { assertScanAllowedBeforeOpen } from "../src/utils/scanAllow";

function DashboardCard({ icon, title, color, onClick, disabled }) {
  return (
    <button
      className="dash-card"
      style={{ background: color, opacity: disabled ? 0.7 : 1 }}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="card-icon">
        <span className="mi" style={{ fontSize: 44 }}>
          {icon}
        </span>
      </span>
      <span className="title">{title}</span>
    </button>
  );
}

export default function Homepage() {
  const router = useRouter();
  const { user, userType, selectedEventPartner, mainLoading, logout } =
    useAuthContext();
  const userEmail = (user?.email || user?.Email || user?.emailId || "").toLowerCase();
  const isHiIndiaLive = userEmail === "hiindialive@gmail.com";
  const [showSplash, setShowSplash] = useState(true);
  const [checkingScan, setCheckingScan] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!showSplash && !mainLoading && !user) {
      router.replace("/login");
    }
  }, [showSplash, mainLoading, user, router]);

  const handleScanPress = async () => {
    if (checkingScan) return;
    setCheckingScan(true);
    try {
      const allowed = await assertScanAllowedBeforeOpen({
        user,
        userType,
        selectedEventPartner,
      });
      if (allowed) {
        router.push("/scanner");
      }
    } finally {
      setCheckingScan(false);
    }
  };

  if (showSplash || mainLoading || !user) {
    return (
      <div className="splash">
        <img src="/HiIndia.png" alt="HiIndia Events" />
      </div>
    );
  }

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="dash-header">
          <img src="/HiIndia.png" alt="HiIndia Events" />
          <button className="icon-btn" onClick={logout} title="Logout">
            <span className="mi">logout</span>
          </button>
        </div>

        <div className="dash-grid">
          <DashboardCard
            icon="event"
            title="Event Details"
            color="#4CAF50"
            onClick={() => router.push("/events")}
          />
          {isHiIndiaLive && (
            <DashboardCard
              icon="group"
              title="Participants Scan Count"
              color="#FF9800"
              onClick={() => router.push("/participants")}
            />
          )}
          <DashboardCard
            icon="qr_code_scanner"
            title={checkingScan ? "Checking…" : "Scan"}
            color="#9C27B0"
            onClick={handleScanPress}
            disabled={checkingScan}
          />
        </div>

        <div className="version-footer">v 1.0.5</div>
      </div>
    </div>
  );
}
