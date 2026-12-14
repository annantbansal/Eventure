import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';

const ClubDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/dashboard/club`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.data.success) {
          toast.error('Dashboard cannot be fetched!');
        } else {
          setData(res.data);
        }
      } catch (error) {
        console.log(error);
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <Loading />;

  const { totalEvents, totalRegistrations, avgFillRates, upcomingEvents, events } = data;

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      {/* Scrollable Content Wrapper */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 md:p-6">
        <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-indigo-500 via-purple-400 to-purple-600 bg-clip-text text-transparent">
          Club Dashboard
        </h2>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-8">
          <div className="bg-white shadow rounded-lg p-3 md:p-5 text-center">
            <h3 className="text-md md:text-lg font-semibold text-gray-600">Total Events</h3>
            <p className="text-2xl md:text-3xl font-bold text-indigo-600">{totalEvents}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-3 md:p-5 text-center">
            <h3 className="text-md md:text-lg font-semibold text-gray-600">Total Registrations</h3>
            <p className="text-2xl md:text-3xl font-bold text-purple-600">{totalRegistrations}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-3 md:p-5 text-center">
            <h3 className="text-md md:text-lg font-semibold text-gray-600">Average Fill Rate</h3>
            <p className="text-2xl md:text-3xl font-bold text-indigo-600">{avgFillRates}%</p>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="mb-8">
          <h3 className="text-2xl font-semibold mb-4 text-gray-700">Upcoming Events</h3>
          {upcomingEvents.length === 0 ? (
            <p className="text-gray-500 italic">No upcoming events</p>
          ) : (
            <ul className="space-y-2">
              {upcomingEvents.map((e) => (
                <li
                  key={e._id}
                  className="bg-white p-3 rounded-lg shadow flex justify-between items-center hover:shadow-md transition"
                >
                  <span className="font-medium">{e.title}</span>
                  <span className="text-gray-500">
                    {new Date(e.date).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Your Events */}
        <div className="pb-6">
          <h3 className="text-2xl font-semibold mb-4 text-gray-700">Your Events</h3>
          {events.length === 0 ? (
            <p className="text-gray-500 italic">No events created yet</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="bg-white shadow-md hover:shadow-lg rounded-xl p-4 cursor-pointer transition transform hover:scale-105"
                  onClick={() => navigate(`/events/${event._id}`)}
                >
                  <h4 className="text-xl font-bold text-indigo-600">{event.title}</h4>
                  <p className="text-gray-600 mt-1">
                    {new Date(event.date).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    {event.registered.length} Registered
                  </p>
                  {event.seats && (
                    <p className="text-sm text-gray-500">
                      {(event.registered.length / event.seats * 100).toFixed(1)}% filled
                    </p>
                  )}
                </div>
              ))}
            </div>
            
          )}
          <button
  onClick={(e) => {
    e.stopPropagation();
    window.open(`/scan`, "_blank");
  }}
  className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-purple-600 
             text-white py-2 rounded-lg font-medium shadow 
             hover:shadow-lg hover:opacity-90 transition-all"
>
  Scan Attendance
</button>
        </div>
      </div>
    </div>
  );
};

export default ClubDashboard;
