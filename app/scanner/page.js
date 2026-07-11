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

    const safeStop = async (s) => {
      if (!s) return;
      try {
        // isScanning is true only while the camera is actively running;
        // calling stop() otherwise throws and crashes the page.
        if (s.isScanning) {
          await s.stop();
        }
        s.clear();
      } catch (e) {
        console.warn("Scanner stop/clear warning:", e);
      }
    };

    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;

        scanner = new Html5Qrcode("qr-reader");
        scannerRef.current = scanner;

        const onScanSuccess = (decodedText) => {
          if (handledRef.current) return;
          handledRef.current = true;

          let scanData = decodedText;
          // vCard format: extract the email like the mobile app does
          try {
            if (decodedText.includes("BEGIN:VCARD")) {
              const emailMatch = decodedText.match(
                /EMAIL[^:]*:(.*?)(?:\r?\n|$)/i
              );
              if (emailMatch && emailMatch[1]) {
                scanData = emailMatch[1].trim().toLowerCase();
              }
            }
          } catch (e) {
            console.warn("Error parsing scanned data:", e);
          }

          if (navigator.vibrate) navigator.vibrate(80);

          // Fully stop the camera BEFORE navigating; unmounting the page
          // while the scanner is still running crashes html5-qrcode.
          safeStop(scanner).finally(() => {
            scannerRef.current = null;
            router.push(`/scan-result?data=${encodeURIComponent(scanData)}`);
          });
        };

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 260, height: 260 } },
          onScanSuccess,
          () => {}
        );

        // Page navigated away while the camera was starting up
        if (cancelled) {
          await safeStop(scanner);
          scannerRef.current = null;
        }
      } catch (err) {
        console.error("Camera start error:", err);
        if (!cancelled) {
          setError(
            "Unable to access the camera. Please grant camera permission and reload."
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s) {
        safeStop(s);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
