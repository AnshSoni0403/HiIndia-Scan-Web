"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuthContext } from "../src/context/AuthContext";

function DashboardCard({ icon, title, color, onClick }) {
  return (
    <button className="dash-card" style={{ background: color }} onClick={onClick}>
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
  const { user, mainLoading, logout } = useAuthContext();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!showSplash && !mainLoading && !user) {
      router.replace("/login");
    }
  }, [showSplash, mainLoading, user, router]);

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
          <DashboardCard
            icon="group"
            title="Participants Scan Count"
            color="#FF9800"
            onClick={() => router.push("/participants")}
          />
          <DashboardCard
            icon="qr_code_scanner"
            title="Scan"
            color="#9C27B0"
            onClick={() => router.push("/scanner")}
          />
        </div>

        <div className="version-footer">v 1.0.5</div>
      </div>
    </div>
  );
}
