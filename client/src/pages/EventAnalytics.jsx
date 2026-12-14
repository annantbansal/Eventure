
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loading from "../components/Loading";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#6366F1",
  "#A855F7",
  "#EC4899",
  "#14B8A6",
  "#F59E0B",
  "#0EA5E9",
];

const API = import.meta.env.VITE_BACKEND_URL;

const yearMapping = {
  1: "1st Year",
  2: "2nd Year",
  3: "3rd Year",
  4: "4th Year",
};

const StatCard = ({ title, value, subtitle, icon, color }) => (
  <div className="bg-white rounded-xl shadow p-5 hover:shadow-md transition-all">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800 mt-3">
          {value}
        </h3>
        <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
      </div>

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <span className="text-xl">{icon}</span>
      </div>
    </div>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-3xl mb-4">
      📋
    </div>

    <h3 className="font-semibold text-gray-700">
      Nothing to display
    </h3>

    <p className="text-sm text-gray-400 mt-1">
      {message}
    </p>
  </div>
);

const EventAnalytics = () => {
  const { id } = useParams();

  const [eventData, setEventData] = useState(null);
  const [prediction, setPrediction] = useState(null);

  const [selectedList, setSelectedList] = useState("participants");
  const [showList, setShowList] = useState(true);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState("");
  // Sentiment Analysis
const [sentimentResult, setSentimentResult] = useState(null);
const [sentimentLoading, setSentimentLoading] = useState(false);

  // Fetch event analytics
  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);

      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `${API}/api/dashboard/event/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.data.success) {
          toast.error("Unable to fetch event analytics");
          return;
        }

        setEventData(res.data);
      } catch (error) {
        console.error(error);

        toast.error(
          error.response?.data?.message ||
          "Failed to fetch event analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [id]);

  // Predict event fullness
  const handlePrediction = async () => {
    try {
      setPredictionLoading(true);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API}/api/dashboard/event/${id}/predict`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        setPrediction(res.data.prediction);
      } else {
        toast.error("Prediction could not be generated");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Prediction failed"
      );
    } finally {
      setPredictionLoading(false);
    }
  };
// Analyze event sentiment
const handleSentimentAnalysis = async () => {
  try {
    setSentimentLoading(true);

    const token = localStorage.getItem("token");

    const res = await axios.post(
      `${API}/api/dashboard/event/${id}/sentiment`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 310000,
      }
    );

    if (res.data.success) {
      setSentimentResult(res.data);
      toast.success("Sentiment analysis completed successfully!");
    } else {
      toast.error(
        res.data.message || "Sentiment analysis could not be completed."
      );
    }
  } catch (error) {
    console.error("Sentiment Analysis Error:", error);

    toast.error(
      error.response?.data?.message ||
      "Failed to analyze event sentiment."
    );
  } finally {
    setSentimentLoading(false);
  }
};
  // Download participants or attendees
  const handleDownload = async (format) => {
    const downloadKey = `${selectedList}-${format}`;

    try {
      setDownloadLoading(downloadKey);

      const token = localStorage.getItem("token");

      const endpoint =
        selectedList === "participants"
          ? `${API}/api/dashboard/event/${id}/${format}`
          : `${API}/api/dashboard/event/${id}/attendees/${format}`;

      const res = await axios.get(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const mimeType =
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      const blob = new Blob([res.data], {
        type: mimeType,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const eventName = (eventData?.eventTitle || "event")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();

      link.href = url;
      link.download = `${eventName}_${selectedList}.${format === "excel" ? "xlsx" : "pdf"}`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      toast.success(
        `${selectedList === "participants" ? "Participants" : "Attendees"} ${format.toUpperCase()} downloaded!`
      );
    } catch (error) {
      console.error(error);
      toast.error(`Failed to download ${format.toUpperCase()}`);
    } finally {
      setDownloadLoading("");
    }
  };

  if (loading) return <Loading />;

  if (!eventData) {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <h2 className="text-xl font-bold text-gray-700">
              Analytics unavailable
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Unable to load this event's analytics.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const {
    eventTitle,
    totalParticipants = 0,
    totalAttendees = 0,
    attendanceRate: backendAttendanceRate,
    seatFilledPercent,
    branchSplit = {},
    yearSplit = {},
    date,
    seats,
  } = eventData;

  // Backward-compatible data handling
  const participants =
    eventData.participants || eventData.students || [];

  const attendees = eventData.attendees || [];

  const attendanceRate =
    backendAttendanceRate ??
    (totalParticipants > 0
      ? Number(
          ((totalAttendees / totalParticipants) * 100).toFixed(1)
        )
      : 0);

  const activeStudents =
    selectedList === "participants"
      ? participants
      : attendees;

  // Search filtering
  const query = search.trim().toLowerCase();

  const filteredStudents = activeStudents.filter((student) => {
    return (
      student.name?.toLowerCase().includes(query) ||
      student.rollno?.toLowerCase().includes(query) ||
      student.branch?.toLowerCase().includes(query) ||
      String(student.year || "").toLowerCase().includes(query) ||
      String(yearMapping[student.year] || "").toLowerCase().includes(query)
    );
  });

  // Branch chart data
  const branchData = Object.entries(branchSplit).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  // Year chart data
 // Year chart data - sorted in ascending order
const yearData = Object.entries(yearSplit)
  .map(([key, value]) => ({
    yearNumber: Number(String(key).match(/\d+/)?.[0]),
    year: yearMapping[Number(String(key).match(/\d+/)?.[0])] || key,
    value: Number(value) || 0,
  }))
  .filter((item) => [1, 2, 3, 4].includes(item.yearNumber))
  .sort((a, b) => a.yearNumber - b.yearNumber);

  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date unavailable";

  const numericSeatPercent =
    seatFilledPercent != null
      ? Number(seatFilledPercent)
      : null;

  return (
    // IMPORTANT: Same parent layout as the OLD PAGE
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">

      {/* IMPORTANT: This is the only vertical scrolling container */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-500 via-purple-400 to-purple-600 bg-clip-text text-transparent">
              Event Analytics
            </h2>

            <p className="text-gray-500">
              Track registrations, attendance and event performance.
            </p>
          </div>

          <button
            onClick={handlePrediction}
            disabled={predictionLoading}
            className="py-2.5 px-5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 text-white font-semibold transition-all disabled:opacity-60"
          >
            {predictionLoading
              ? "Generating..."
              : "✦ Predict Event Fullness"}
          </button>

        </div>

        {/* EVENT INFORMATION */}
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-purple-600 rounded-xl p-6 md:p-8 text-white shadow mb-6">

          <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4" />

          <div className="relative z-10">

            <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-semibold tracking-wide mb-4">
              EVENT OVERVIEW
            </span>

            <h2 className="text-2xl md:text-3xl font-bold">
              {eventTitle}
            </h2>

            <div className="flex flex-wrap gap-x-6 gap-y-3 mt-5 text-sm text-indigo-100">
              <span>📅 {formattedDate}</span>
              <span>👥 {totalParticipants} Registrations</span>
              <span>✓ {totalAttendees} Attended</span>
              <span>
                🎟️ {seats != null ? `${seats} Total Seats` : "Unlimited Seats"}
              </span>
            </div>

          </div>
        </div>

        {/* STATISTICS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

          <StatCard
            title="Total Participants"
            value={totalParticipants}
            subtitle="Successfully registered"
            icon="👥"
            color="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Total Attendees"
            value={totalAttendees}
            subtitle="QR attendance verified"
            icon="✓"
            color="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Attendance Rate"
            value={`${attendanceRate}%`}
            subtitle="Attendees / Registrations"
            icon="📊"
            color="bg-purple-50 text-purple-600"
          />

          <StatCard
            title="Seats Filled"
            value={
              numericSeatPercent !== null
                ? `${numericSeatPercent}%`
                : "N/A"
            }
            subtitle={
              seats != null
                ? `${totalParticipants} / ${seats} seats`
                : "No seat limit configured"
            }
            icon="🎟️"
            color="bg-amber-50 text-amber-600"
          />

        </div>

        {/* SEAT UTILIZATION */}
        {seats != null && seats > 0 && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">

            <div className="flex justify-between items-center mb-3">
              <div>
                <h3 className="font-bold text-gray-800">
                  Seat Utilization
                </h3>

                <p className="text-sm text-gray-400 mt-1">
                  Current event registration capacity
                </p>
              </div>

              <span className="text-lg font-bold text-indigo-600">
                {numericSeatPercent ?? 0}%
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-700"
                style={{
                  width: `${Math.min(Math.max(numericSeatPercent ?? 0, 0), 100)}%`,
                }}
              />
            </div>

            <div className="flex justify-between text-xs text-gray-400 mt-3">
              <span>{totalParticipants} Registered</span>
              <span>
                {Math.max(seats - totalParticipants, 0)} Seats Remaining
              </span>
            </div>

          </div>
        )}

        {/* CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* BRANCH DISTRIBUTION */}
          <div className="bg-white p-4 rounded-lg shadow">

            <h4 className="font-semibold text-gray-700 mb-1">
              Branch Distribution
            </h4>

            <p className="text-sm text-gray-400 mb-3">
              Registration distribution across branches
            </p>

            {branchData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={branchData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    outerRadius={90}
                    innerRadius={48}
                    paddingAngle={3}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {branchData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      `${value} Students`,
                      "Registrations",
                    ]}
                  />

                  <Legend verticalAlign="bottom" height={35} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No branch registration data available." />
            )}

          </div>

          {/* YEAR DISTRIBUTION */}
          <div className="bg-white p-4 rounded-lg shadow">

            <h4 className="font-semibold text-gray-700 mb-1">
              Year-wise Distribution
            </h4>

            <p className="text-sm text-gray-400 mb-3">
              Registrations from different academic years
            </p>

            {yearData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={yearData}
                  margin={{
                    top: 15,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                  barSize={45}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />

                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#94A3B8" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    cursor={{ fill: "#EEF2FF" }}
                    formatter={(value) => [
                      `${value} Students`,
                      "Registrations",
                    ]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                    }}
                  />

                  <Bar
                    dataKey="value"
                    name="Students"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No year-wise registration data available." />
            )}

          </div>

        </div>

        {/* PREDICTION RESULTS */}
        {prediction && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">

              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Event Fullness Prediction
                </h3>

                <p className="text-sm text-gray-400 mt-1">
                  Registration pace-based forecast
                </p>
              </div>

              {prediction.confidence && (
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold w-fit ${
                    prediction.confidence === "High"
                      ? "bg-emerald-50 text-emerald-700"
                      : prediction.confidence === "Medium"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {prediction.confidence} Confidence
                </span>
              )}

            </div>

            {!prediction.hasSeatLimit ? (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 text-amber-800 text-sm">
                {prediction.message || "No seat limit configured for this event."}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

                  <div className="bg-indigo-50 rounded-lg p-4">
                    <p className="text-sm text-indigo-600">Current Fill</p>
                    <h3 className="text-2xl font-bold text-indigo-700 mt-2">
                      {prediction.currentFill}%
                    </h3>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-purple-600">Predicted Fill</p>
                    <h3 className="text-2xl font-bold text-purple-700 mt-2">
                      {prediction.predictedFill}%
                    </h3>
                  </div>

                  <div className="bg-emerald-50 rounded-lg p-4">
                    <p className="text-sm text-emerald-600">
                      Expected Registrations
                    </p>
                    <h3 className="text-2xl font-bold text-emerald-700 mt-2">
                      {prediction.projectedRegistrations}
                    </h3>
                  </div>

                </div>

                <div className="bg-slate-50 rounded-lg p-4">

                  <div className="flex flex-wrap justify-between gap-3 text-sm text-gray-600">
                    <span>
                      Current registrations: {prediction.totalRegistrations}
                    </span>

                    <span>
                      Remaining days: {prediction.daysRemaining}
                    </span>

                    <span>
                      Registration pace: {prediction.registrationRate}/day
                    </span>
                  </div>

                  <div
                    className={`mt-4 p-4 rounded-lg font-semibold text-sm ${
                      prediction.predictedFull
                        ? "bg-red-50 text-red-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {prediction.predictedFull
                      ? "⚠ Based on the current registration pace, this event is expected to reach its seat limit."
                      : "✓ Based on the current registration pace, the event is not expected to reach its seat limit."}
                  </div>

                  {prediction.message && (
                    <p className="text-xs text-gray-400 mt-3">
                      {prediction.message}
                    </p>
                  )}

                </div>
              </>
            )}

          </div>
        )}

{/* EVENT SENTIMENT ANALYSIS */}
<div className="bg-white rounded-lg shadow mb-6 overflow-hidden">

  {/* SECTION HEADER */}
  <div className="p-5 md:p-6 border-b border-gray-100">

    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

      <div>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-xl">
            ✦
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-800">
              AI Sentiment Analysis
            </h3>

            <p className="text-sm text-gray-400 mt-1">
              Understand student feedback and event satisfaction.
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={handleSentimentAnalysis}
        disabled={sentimentLoading}
        className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 text-white text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {sentimentLoading
          ? "✦ Analyzing Reviews..."
          : sentimentResult
          ? "↻ Refresh Analysis"
          : "✦ Analyze Sentiment"}
      </button>

    </div>

    <p className="text-xs text-gray-400 mt-4">
      AI-powered analysis of submitted event reviews, identifying
      student sentiment, feedback patterns, strengths and areas
      for improvement.
    </p>

  </div>

  {/* INITIAL STATE */}
  {!sentimentResult && !sentimentLoading && (
    <div className="p-8 md:p-12 text-center">

      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center text-3xl mx-auto mb-4">
        🤖
      </div>

      <h4 className="text-lg font-bold text-gray-800">
        Discover What Students Think
      </h4>

      <p className="text-sm text-gray-400 max-w-lg mx-auto mt-2">
        Generate an AI-powered report from student reviews to
        understand overall satisfaction, sentiment distribution,
        common feedback and possible improvements.
      </p>

      <p className="text-xs text-indigo-500 mt-4 font-medium">
        Click Analyze Sentiment to generate your event report.
      </p>

    </div>
  )}

  {/* LOADING STATE */}
  {sentimentLoading && (
    <div className="p-10 text-center">

      <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />

      <h4 className="font-semibold text-gray-700">
        Analyzing Student Feedback...
      </h4>

      <p className="text-sm text-gray-400 mt-2">
        AI is processing reviews and generating insights.
        This may take a few moments.
      </p>

    </div>
  )}

  {/* ANALYSIS RESULTS */}
  {sentimentResult && !sentimentLoading && (() => {

    const analysis = sentimentResult.analysis || {};
    const health = analysis.health || {};
    const distribution = analysis.sentiment_dist || {};
    const summaries = analysis.summaries || {};
    const keywords = analysis.keywords || {};
    const insights = analysis.insights || {};

    const positive = Number(distribution.Positive || 0);
    const neutral = Number(distribution.Neutral || 0);
    const negative = Number(distribution.Negative || 0);

    const sentimentItems = [
      {
        label: "Positive",
        value: positive,
        color: "bg-emerald-500",
        textColor: "text-emerald-700",
        bg: "bg-emerald-50",
      },
      {
        label: "Neutral",
        value: neutral,
        color: "bg-amber-400",
        textColor: "text-amber-700",
        bg: "bg-amber-50",
      },
      {
        label: "Negative",
        value: negative,
        color: "bg-rose-500",
        textColor: "text-rose-700",
        bg: "bg-rose-50",
      },
    ];

    const keywordColors = {
      positive: "bg-emerald-50 text-emerald-700 border-emerald-100",
      neutral: "bg-amber-50 text-amber-700 border-amber-100",
      negative: "bg-rose-50 text-rose-700 border-rose-100",
    };

    return (
      <div className="p-5 md:p-6 space-y-6">

        {/* REPORT META */}
        <div className="flex flex-wrap justify-between items-center gap-3">

          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">
              Analysis Report
            </p>

            <p className="text-sm text-gray-600 mt-1">
              {sentimentResult.eventTitle || eventTitle}
            </p>
          </div>

          <span className="px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">
            {sentimentResult.analyzedReviews || 0} Reviews Analyzed
            {sentimentResult.totalReviews > sentimentResult.analyzedReviews
              ? ` / ${sentimentResult.totalReviews} Total`
              : ""}
          </span>

        </div>

        {/* TOP STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <div className="rounded-xl p-5 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
            <p className="text-sm font-medium text-indigo-600">
              Event Health Score
            </p>

            <h3 className="text-3xl font-bold text-indigo-800 mt-3">
              {health.score != null
                ? `${health.score}/100`
                : "N/A"}
            </h3>

            <p className="text-xs text-indigo-500 mt-2">
              {health.health || "Health score unavailable"}
            </p>
          </div>

          <div className="rounded-xl p-5 bg-slate-50 border border-gray-100">
            <p className="text-sm font-medium text-gray-500">
              Average Rating
            </p>

            <h3 className="text-3xl font-bold text-gray-800 mt-3">
              {analysis.avg_rating != null
                ? `${Number(analysis.avg_rating).toFixed(2)}/5`
                : "N/A"}
            </h3>

            <p className="text-xs text-gray-400 mt-2">
              Average student review rating
            </p>
          </div>

          <div className="rounded-xl p-5 bg-emerald-50 border border-emerald-100">
            <p className="text-sm font-medium text-emerald-700">
              Positive Feedback
            </p>

            <h3 className="text-3xl font-bold text-emerald-800 mt-3">
              {positive}%
            </h3>

            <p className="text-xs text-emerald-600 mt-2">
              Students with positive sentiment
            </p>
          </div>

          <div className="rounded-xl p-5 bg-purple-50 border border-purple-100">
            <p className="text-sm font-medium text-purple-700">
              Total Reviews
            </p>

            <h3 className="text-3xl font-bold text-purple-800 mt-3">
              {sentimentResult.totalReviews ?? analysis.total ?? 0}
            </h3>

            <p className="text-xs text-purple-600 mt-2">
              Submitted event feedback
            </p>
          </div>

        </div>

        {/* SENTIMENT DISTRIBUTION */}
        <div className="border border-gray-100 rounded-xl p-5">

          <div className="mb-5">
            <h4 className="font-bold text-gray-800">
              Sentiment Distribution
            </h4>

            <p className="text-sm text-gray-400 mt-1">
              Overall emotional response from student reviews
            </p>
          </div>

          <div className="space-y-5">

            {sentimentItems.map((item) => (

              <div key={item.label}>

                <div className="flex justify-between items-center mb-2">

                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />

                    <span className="text-sm font-semibold text-gray-700">
                      {item.label}
                    </span>
                  </div>

                  <span className={`text-sm font-bold ${item.textColor}`}>
                    {item.value}%
                  </span>

                </div>

                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">

                  <div
                    className={`h-full ${item.color} rounded-full transition-all duration-700`}
                    style={{
                      width: `${Math.min(Math.max(item.value, 0), 100)}%`,
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* AI GENERATED SUMMARIES */}
        <div>

          <h4 className="font-bold text-gray-800 mb-1">
            AI-Generated Feedback Summary
          </h4>

          <p className="text-sm text-gray-400 mb-4">
            What students are saying about this event
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {[
              {
                title: "Positive Feedback",
                description: summaries.positive,
                color: "border-emerald-200 bg-emerald-50",
                heading: "text-emerald-800",
                icon: "😊",
              },
              {
                title: "Neutral Feedback",
                description: summaries.neutral,
                color: "border-amber-200 bg-amber-50",
                heading: "text-amber-800",
                icon: "😐",
              },
              {
                title: "Negative Feedback",
                description: summaries.negative,
                color: "border-rose-200 bg-rose-50",
                heading: "text-rose-800",
                icon: "😟",
              },
            ].map((item) => (

              <div
                key={item.title}
                className={`rounded-xl border p-5 ${item.color}`}
              >

                <div className="flex items-center gap-2 mb-3">

                  <span className="text-xl">
                    {item.icon}
                  </span>

                  <h5 className={`font-bold text-sm ${item.heading}`}>
                    {item.title}
                  </h5>

                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.description || "No summary available."}
                </p>

              </div>

            ))}

          </div>

        </div>

        {/* KEYWORDS */}
        <div className="border border-gray-100 rounded-xl p-5">

          <h4 className="font-bold text-gray-800">
            Frequently Mentioned Keywords
          </h4>

          <p className="text-sm text-gray-400 mt-1 mb-5">
            Important topics identified from student feedback
          </p>

          <div className="space-y-4">

            {["positive", "neutral", "negative"].map((type) => {

              const items = keywords[type] || [];

              return (
                <div key={type}>

                  <p className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-2">
                    {type} keywords
                  </p>

                  {items.length > 0 ? (

                    <div className="flex flex-wrap gap-2">

                      {items.map((item, index) => (

                        <span
                          key={`${type}-${item.word}-${index}`}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${keywordColors[type]}`}
                        >
                          {item.word}
                          <span className="opacity-60 ml-1">
                            {Number(item.score).toFixed(2)}
                          </span>
                        </span>

                      ))}

                    </div>

                  ) : (
                    <p className="text-xs text-gray-400">
                      No {type} keywords identified.
                    </p>
                  )}

                </div>
              );

            })}

          </div>

        </div>

        {/* STRENGTHS AND SUGGESTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="text-xl">💪</span>

              <h4 className="font-bold text-emerald-800">
                Event Strengths
              </h4>

            </div>

            {insights.strengths?.length > 0 ? (

              <ul className="space-y-3">

                {insights.strengths.map((item, index) => (

                  <li
                    key={index}
                    className="flex gap-2 text-sm text-gray-700 leading-relaxed"
                  >
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{item}</span>
                  </li>

                ))}

              </ul>

            ) : (
              <p className="text-sm text-gray-500">
                No strengths identified.
              </p>
            )}

          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-5">

            <div className="flex items-center gap-2 mb-4">

              <span className="text-xl">💡</span>

              <h4 className="font-bold text-amber-800">
                Suggestions for Improvement
              </h4>

            </div>

            {insights.suggestions?.length > 0 ? (

              <ul className="space-y-3">

                {insights.suggestions.map((item, index) => (

                  <li
                    key={index}
                    className="flex gap-2 text-sm text-gray-700 leading-relaxed"
                  >
                    <span className="text-amber-600 font-bold">→</span>
                    <span>{item}</span>
                  </li>

                ))}

              </ul>

            ) : (
              <p className="text-sm text-gray-500">
                No improvement suggestions available.
              </p>
            )}

          </div>

        </div>

        {/* INDIVIDUAL REVIEW ANALYSIS */}
        <div className="border border-gray-100 rounded-xl overflow-hidden">

          <div className="p-5 border-b border-gray-100">

            <h4 className="font-bold text-gray-800">
              Individual Review Analysis
            </h4>

            <p className="text-sm text-gray-400 mt-1">
              Sentiment detected for each analyzed student review
            </p>

          </div>

          {analysis.per_comment?.length > 0 ? (

            <div className="divide-y divide-gray-100">

              {analysis.per_comment.map((review, index) => {

                const label = String(review.label || "neutral").toLowerCase();

                const sentimentStyle = {
                  positive: "bg-emerald-50 text-emerald-700",
                  neutral: "bg-amber-50 text-amber-700",
                  negative: "bg-rose-50 text-rose-700",
                };

                const rating = Number(review.rating || 0);
                const confidence = Number(review.score || 0);

                return (
                  <div
                    key={index}
                    className="p-5 hover:bg-slate-50/70 transition-colors"
                  >

                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                      <div className="flex-1 min-w-0">

                        <p className="text-sm text-gray-700 leading-relaxed break-words">
                          "{review.comment}"
                        </p>

                        <div className="flex flex-wrap items-center gap-3 mt-3">

                          <span className="text-xs text-amber-600 font-semibold">
                            ★ {rating}/5
                          </span>

                          <span className="text-xs text-gray-400">
                            Confidence: {(confidence * 100).toFixed(2)}%
                          </span>

                        </div>

                      </div>

                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize w-fit ${
                          sentimentStyle[label] || sentimentStyle.neutral
                        }`}
                      >
                        {label}
                      </span>

                    </div>

                  </div>
                );

              })}

            </div>

          ) : (
            <div className="p-6 text-center text-sm text-gray-400">
              No individual review results available.
            </div>
          )}

        </div>

        {/* REPORT FOOTNOTE */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">

          <p className="text-xs text-indigo-700 leading-relaxed">
            <strong>AI-generated insights:</strong> Results are based on
            the reviews analyzed for this event. Sentiment predictions
            and recommendations are automated and should be interpreted
            alongside the actual student feedback.
            {sentimentResult.totalReviews > sentimentResult.analyzedReviews &&
              ` Only the ${sentimentResult.analyzedReviews} most recent reviews were analyzed out of ${sentimentResult.totalReviews} total reviews.`}
          </p>

        </div>

      </div>
    );

  })()}

</div>

        {/* PARTICIPANTS AND ATTENDEES */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-6">

          {/* LIST HEADER */}
          <div className="p-5 md:p-6 border-b border-gray-100">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Student Records
                </h3>

                <p className="text-sm text-gray-400 mt-1">
                  Manage registered participants and verified attendees.
                </p>
              </div>

              <button
                onClick={() => setShowList(!showList)}
                className="px-4 py-2.5 rounded-lg border border-indigo-100 text-indigo-600 hover:bg-indigo-50 font-semibold text-sm transition-all"
              >
                {showList ? "Hide List ↑" : "Show List ↓"}
              </button>

            </div>

            {/* TABS */}
            <div className="flex flex-wrap gap-2 mt-6">

              <button
                onClick={() => {
                  setSelectedList("participants");
                  setSearch("");
                }}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  selectedList === "participants"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-indigo-50"
                }`}
              >
                Participants ({participants.length})
              </button>

              <button
                onClick={() => {
                  setSelectedList("attendees");
                  setSearch("");
                }}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  selectedList === "attendees"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-indigo-50"
                }`}
              >
                Attendees ({attendees.length})
              </button>

            </div>

          </div>

          {showList && (
            <div className="p-5 md:p-6">

              {/* LIST DESCRIPTION AND DOWNLOADS */}
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-5">

                <div>
                  <h4 className="font-bold text-gray-800">
                    {selectedList === "participants"
                      ? "Registered Participants"
                      : "Verified Attendees"}
                  </h4>

                  <p className="text-xs text-gray-400 mt-1">
                    {activeStudents.length} records available
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">

                  <button
                    onClick={() => handleDownload("pdf")}
                    disabled={!!downloadLoading}
                    className="px-4 py-2.5 rounded-lg border border-red-100 bg-red-50 text-red-600 hover:bg-red-100 text-sm font-semibold transition-all disabled:opacity-50"
                  >
                    {downloadLoading === `${selectedList}-pdf`
                      ? "Downloading..."
                      : "↓ Download PDF"}
                  </button>

                  <button
                    onClick={() => handleDownload("excel")}
                    disabled={!!downloadLoading}
                    className="px-4 py-2.5 rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-semibold transition-all disabled:opacity-50"
                  >
                    {downloadLoading === `${selectedList}-excel`
                      ? "Downloading..."
                      : "↓ Download Excel"}
                  </button>

                </div>

              </div>

              {/* SEARCH */}
              <div className="mb-5">

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, roll number, branch or year..."
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 text-sm transition-all"
                />

              </div>

              {/* TABLE */}
              {filteredStudents.length > 0 ? (

                <div className="overflow-x-auto rounded-lg border border-gray-100">

                  <table className="w-full min-w-[650px] text-sm text-left">

                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">

                      <tr>
                        <th className="px-5 py-4 font-semibold">S.No</th>
                        <th className="px-5 py-4 font-semibold">Student Name</th>
                        <th className="px-5 py-4 font-semibold">Roll Number</th>
                        <th className="px-5 py-4 font-semibold">Branch</th>
                        <th className="px-5 py-4 font-semibold">Year</th>
                      </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-100">

                      {filteredStudents.map((student, index) => (

                        <tr
                          key={student._id || student.rollno || index}
                          className="hover:bg-indigo-50/40 transition-colors"
                        >

                          <td className="px-5 py-4 text-gray-400 font-medium">
                            {index + 1}
                          </td>

                          <td className="px-5 py-4 font-semibold text-gray-700">
                            {student.name || "N/A"}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {student.rollno || "N/A"}
                          </td>

                          <td className="px-5 py-4">
                            <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-semibold">
                              {student.branch || "N/A"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {yearMapping[student.year] || student.year || "N/A"}
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              ) : (
                <EmptyState
                  message={
                    activeStudents.length === 0
                      ? selectedList === "participants"
                        ? "No students have registered for this event yet."
                        : "No students have been marked present yet."
                      : "No students match your search."
                  }
                />
              )}

              <div className="flex flex-wrap justify-between items-center gap-3 mt-5 text-xs text-gray-400">

                <span>
                  Showing {filteredStudents.length} of {activeStudents.length} records
                </span>

                <span>
                  {selectedList === "attendees"
                    ? "Attendance verified through QR scanning"
                    : "All successfully registered students"}
                </span>

              </div>

            </div>
          )}

        </div>

        {/* FOOTER */}
        <div className="text-center py-4 text-xs text-gray-400">
          Eventure : KIET Event Management Platform
        </div>

      </div>
    </div>
  );
};

export default EventAnalytics;
