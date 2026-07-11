"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../src/components/AuthGuard";

function ScannerScreen() {
  const router = useRouter();
  const scannerRef = useRef(null);
  const handledRef = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let scanner;
    let cancelled = false;

    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (cancelled) return;

      scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      const onScanSuccess = (decodedText) => {
        if (handledRef.current) return;
        handledRef.current = true;

        let scanData = decodedText;
        // vCard format: extract the email like the mobile app does
        if (decodedText.includes("BEGIN:VCARD")) {
          const emailMatch = decodedText.match(/EMAIL[^:]*:(.*?)(?:\r?\n|$)/i);
          if (emailMatch && emailMatch[1]) {
            scanData = emailMatch[1].trim().toLowerCase();
          }
        }

        if (navigator.vibrate) navigator.vibrate(80);

        scanner
          .stop()
          .catch(() => {})
          .finally(() => {
            router.push(`/scan-result?data=${encodeURIComponent(scanData)}`);
          });
      };

      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 260 } },
          onScanSuccess,
          () => {}
        );
      } catch (err) {
        console.error("Camera start error:", err);
        setError(
          "Unable to access the camera. Please grant camera permission and reload."
        );
      }
    })();

    return () => {
      cancelled = true;
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [router]);

  return (
    <div className="scanner-page">
      <button className="scanner-back" onClick={() => router.push("/")}>
        Back to Home
      </button>

      {error ? (
        <div className="center-info">
          <span className="mi" style={{ fontSize: 56 }}>
            no_photography
          </span>
          <span>{error}</span>
          <button
            className="view-more-btn"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div id="qr-reader" />
          <div className="scanner-hint">
            Point the camera at a participant&apos;s QR code
          </div>
        </>
      )}
    </div>
  );
}

export default function ScannerPage() {
  return (
    <AuthGuard>
      <ScannerScreen />
    </AuthGuard>
  );
}
