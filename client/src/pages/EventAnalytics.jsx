// ✅ Full Updated EventAnalytics.jsx with Histogram-style Year Chart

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

const COLORS = ["#6366F1", "#A855F7", "#EC4899", "#14B8A6", "#F59E0B"];

const EventAnalytics = () => {
  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/event/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!res.data.success) {
          toast.error("Analytics cannot be fetched at the moment");
        } else {
          setEventData(res.data);
        }
      } catch (error) {
        console.log(error);
        toast.error("Failed to fetch Event Analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [id]);

  const handlePrediction = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/event/${id}/predict`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.data.success) {
        toast.error("Prediction cannot be made at the moment");
      } else {
        setPrediction(res.data.prediction);
      }
    } catch (error) {
      console.log(error);
      toast.error("Prediction Failed");
    }
  };
  const handleDownloadExcel=async()=>{
    try {
      const token=localStorage.getItem('token');
      const res=await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/event/${id}/excel`,
        {
          headers:{Authorization: `Bearer ${token}`},
          responseType:"blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "participants.xlsx");   // 👈 change only this
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.log(error);
      toast.error("Failed To Download!");
    }
  }
  const handleDownloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/event/${id}/pdf`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "participants.pdf");
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.log(error);
      toast.error("Failed To Download!");
    }
  };

  if (loading) return <Loading />;

  const {
    eventTitle,
    totalParticipants,
    seatFilledPercent,
    branchSplit,
    yearSplit,
    students,
  } = eventData;

  // ✅ Prepare chart data
  const branchData = Object.entries(branchSplit || {}).map(([name, value]) => ({
    name,
    value,
  }));

  // ✅ Format year data for better readability
  const yearMapping = {
    1: "1st Year",
    2: "2nd Year",
    3: "3rd Year",
    4: "4th Year",
  };

  const yearData = Object.entries(yearSplit || {}).map(([key, value]) => ({
    year: yearMapping[key] || key,
    value,
  }));

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-indigo-500 via-purple-400 to-purple-600 bg-clip-text text-transparent">
          Event Analytics
        </h2>

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-2xl font-bold text-indigo-600">{eventTitle}</h3>
          <p className="text-gray-700 mt-2">
            Total Participants: {totalParticipants}
          </p>
          {seatFilledPercent && (
            <p className="text-gray-700">Seats Filled: {seatFilledPercent}%</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-semibold text-gray-700 mb-3">Branch Split</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={branchData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                  animationDuration={1200}
                >
                  {branchData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h4 className="font-semibold text-gray-700 mb-3">Year Split</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={yearData} barSize={50}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${value} students`, "Count"]}
                  contentStyle={{ backgroundColor: "#f9fafb", borderRadius: "6px" }}
                />
                <Legend />
                <Bar
                  dataKey="value"
                  fill="#6366F1"
                  radius={[6, 6, 0, 0]}
                  animationDuration={1200}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={handlePrediction}
            className="py-2 px-4 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 text-white"
          >
            Predict Fullness
          </button>
          <button
            onClick={handleDownloadPDF}
            className="py-2 px-4 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-700 hover:to-indigo-800 text-white"
          >
            Download PDF
          </button>
          <button
            onClick={handleDownloadExcel}
            className="py-2 px-4 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-700 hover:to-indigo-800 text-white"
          >
            Download EXCEL
          </button>
          <button
            onClick={() => setShowTable((prev) => !prev)}
            className="py-2 px-4 rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            {showTable ? "Hide Participants" : "Show Participants"}
          </button>
        </div>

        {prediction && (
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-2">
              Prediction Results
            </h4>
            <p>Current Fill: {prediction.currentFill}%</p>
            <p>Predicted Fill: {prediction.predictedFill}%</p>
            <p>
              Status:{" "}
              <span
                className={`font-semibold ${
                  prediction.predictedFull ? "text-red-600" : "text-green-600"
                }`}
              >
                {prediction.predictedFull
                  ? "Will be Full"
                  : "Not Expected to be Full"}
              </span>
            </p>
          </div>
        )}

        {showTable && (
          <div className="bg-white p-4 rounded-lg shadow overflow-x-auto">
            <h4 className="text-lg font-semibold text-gray-700 mb-3">
              Registered Students
            </h4>
            <table className="min-w-full text-left text-gray-700 border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 border">Name</th>
                  <th className="p-3 border">Roll No</th>
                  <th className="p-3 border">Branch</th>
                  <th className="p-3 border">Year</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="p-3 border">{s.name}</td>
                    <td className="p-3 border">{s.rollno}</td>
                    <td className="p-3 border">{s.branch}</td>
                    <td className="p-3 border">{s.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventAnalytics;
