import React, { useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import axios from "axios";
import { toast } from "react-toastify";
import { useSearchParams, useNavigate } from "react-router-dom";

const ScanPage = () => {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get("eventId");
  const navigate = useNavigate();

  useEffect(() => {
    const clubToken = localStorage.getItem("token");

    if (!clubToken) {
      toast.error("Unauthorized! Please log in as club admin.");
      return navigate("/");
    }

  }, []);

  useEffect(() => {
    const scanner = new Html5Qrcode("reader");

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 15,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1
          },
          async (decodedText) => {
            await scanner.stop();

            try {
              const clubToken = localStorage.getItem("token");

              const res = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/event/scan/markpresent`,
                {
                  token: decodedText,
                  eventId,
                },
                {
                  headers: {
                    Authorization: `Bearer ${clubToken}`, // CLUB TOKEN
                  },
                }
              );

              if (res.data.success) {
                toast.success("Attendance Marked");
              } else {
                toast.error(res.data.message);
              }
            } catch (error) {
              toast.error(error.response?.data?.message || "Scan failed");
            }

            setTimeout(() => startScanner(), 2000);
          }
        );
      } catch (err) {
        console.log(err);
        toast.error("Scanner error");
      }
    };

    startScanner();

    return () => {
      scanner.stop().catch(() => {});
    };
  }, [eventId]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
        Scan QR to Mark Attendance
      </h2>

      <div className="bg-white shadow-xl rounded-xl p-4">
        <div id="reader" style={{ width: "300px" }} />
      </div>

      <p className="text-gray-500 mt-4 text-sm">
        Point camera at QR code
      </p>
    </div>
  );
};

export default ScanPage;