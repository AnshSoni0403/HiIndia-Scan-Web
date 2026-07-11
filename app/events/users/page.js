"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AuthGuard from "../../../src/components/AuthGuard";
import { useAuthContext } from "../../../src/context/AuthContext";
import { addScanUser, fetchScanUsersByEvent } from "../../../src/api/adminApi";

function ManageScanUsers() {
  const router = useRouter();
  const { user } = useAuthContext();
  const [event, setEvent] = useState(null);
  const [scanUsers, setScanUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const stored = sessionStorage.getItem("selectedEvent");
    if (stored) {
      setEvent(JSON.parse(stored));
    } else {
      router.replace("/events");
    }
  }, [router]);

  const fetchUsers = async (eventId) => {
    setLoading(true);
    try {
      const response = await fetchScanUsersByEvent(eventId);
      if (response.isOk) {
        setScanUsers(response.data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (event?._id) fetchUsers(event._id);
  }, [event]);

  const handleAddUser = async () => {
    if (!firstName || !lastName || !email || !password) {
      toast.error("All fields are required");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstName,
        lastName,
        emailId: email,
        password,
        eventPartnerId: user?._id || user,
        signupCode: "SCANAD",
        eventId: event._id,
      };

      const response = await addScanUser(payload);
      if (response.isOk) {
        toast.success(response.message || "User added successfully");
        setModalVisible(false);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
        fetchUsers(event._id);
      } else {
        toast.error(response.message || "Failed to add user");
      }
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error("Failed to add user");
    } finally {
      setSubmitting(false);
    }
  };

  if (!event) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="gradient-bg">
      <div className="page">
        <div className="screen-header">
          <button className="icon-btn" onClick={() => router.back()}>
            <span className="mi">arrow_back_ios_new</span>
          </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1>Scan Users</h1>
            <div
              style={{
                fontSize: 14,
                color: "rgba(255,255,255,0.7)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {event.exhibitionEventName}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="center-info">
            <div className="spinner" />
          </div>
        ) : (
          <div className="list-container">
            {scanUsers.length === 0 ? (
              <div className="center-info">
                No scan users added yet for this event.
              </div>
            ) : (
              scanUsers.map((item) => (
                <div className="user-card" key={item._id}>
                  <span className="avatar">
                    <span className="mi">person</span>
                  </span>
                  <div className="uinfo">
                    <div className="uname">
                      {item.FirstName} {item.LastName}
                    </div>
                    <div className="uemail">{item.Email}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <button className="fab" onClick={() => setModalVisible(true)}>
          <span className="mi" style={{ fontSize: 32 }}>
            add
          </span>
        </button>

        {modalVisible && (
          <div className="modal-overlay" onClick={() => setModalVisible(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Add Scan User</h3>
                <button onClick={() => setModalVisible(false)}>
                  <span className="mi">close</span>
                </button>
              </div>
              <div className="modal-body">
                <label className="form-label">First Name</label>
                <input
                  className="form-input"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />

                <label className="form-label">Last Name</label>
                <input
                  className="form-input"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />

                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  className="primary-btn full"
                  style={{ marginTop: 25 }}
                  onClick={handleAddUser}
                  disabled={submitting}
                >
                  {submitting ? "Adding..." : "Add User"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ManageScanUsersPage() {
  return (
    <AuthGuard>
      <ManageScanUsers />
    </AuthGuard>
  );
}
