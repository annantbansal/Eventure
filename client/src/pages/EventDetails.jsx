import React, { useContext, useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MapPin, Logs, Calendar, Users, Clock, Linkedin, Building2 } from "lucide-react";
import Loading from '../components/Loading';
import logo from '../assets/logo.png';
import { AuthContext } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const { role } = useContext(AuthContext);
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering,setRegistering]=useState(false);
  const [full,setFull]=useState(false);
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const result = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/event/${id}`);
        if (result.data.success) setEvent(result.data.event);
        else toast.error("Failed to load event details");
      } catch (error) {
        console.log(error);
        toast.error("Error loading event details");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);
  const handleRegister=async()=>{
    if(registering) return;
    setRegistering(true);
    try {
      const token=localStorage.getItem('token');
      const result=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/event/${id}/registerevent`,{},{headers:{Authorization:`Bearer ${token}`}});
      if(result.data.success){
        toast.success("Successfully Registered! Check your email for details.");
      }else{
        toast.error(Response.data.message||"Registration Failed")
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message||"Something Went Wrong!")
    }finally{
      setRegistering(false);
    }
  }
  if (loading) return <Loading />;
  if (!event) return <p className="text-center mt-10 text-gray-600">Event Not Found</p>;

  const seatsLeft = event.seats ? event.seats - event.registered.length : null;
  const seatPercent = event.seats ? (event.registered.length / event.seats) * 100 : 0;
  if(seatsLeft==0) setFull(true);
  return (
    <div className="bg-gray-50 min-h-screen flex flex-col w-full">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 z-50 h-15 w-full backdrop-blur-md shadow-md flex justify-between items-center px-3 bg-transparent sm:px-9">
        <img
          src={logo}
          onClick={() =>{role==='club'?navigate('/clubdashboard'):navigate('/')}}
          alt="Eventure Logo"
          className="w-32 cursor-pointer"
        />

        {role === 'student' && (
          <button
            onClick={handleRegister}
            disabled={registering||full}
            className="flex items-center text-sm sm:text-base whitespace-nowrap justify-center gap-2 py-2.5 px-2 sm:px-4 rounded-lg 
                       bg-gradient-to-r from-indigo-500 to-purple-600 
                       hover:from-indigo-700 hover:to-purple-800 
                       active:scale-95 transition text-white cursor-pointer "
          >
            {!full?registering?"Registering...":"Register Event":"Full!"}
          </button>
        )}

        {role === 'club' && (
          <Link
            to={`/events/${id}/analytics`}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg 
                       bg-gradient-to-r from-indigo-500 to-purple-600 
                       hover:from-indigo-700 hover:to-purple-800 
                       active:scale-95 transition text-white cursor-pointer"
          >
            Event Details
          </Link>
        )}
      </div>
        <div className='bg-white h-15'></div>
      {/* Hero Section */}
      <div className="relative w-full h-[28rem]">
        <img src={event.heroimage} alt={event.title} className="w-full h-full object-cover border-2" />
        <div className="absolute inset-0 bg-black/60 flex flex-col justify-center items-center text-center text-white">
          <p className="text-lg">{new Date(event.date).toLocaleDateString()}</p>
          <h1 className="text-5xl font-extrabold tracking-wide mt-2">{event.title}</h1>
        </div>
      </div>

      {/* Info Cards */}
      <div className="flex flex-wrap justify-center sm:justify-around gap-6 mt-8 px-6 w-full">
        <div className="bg-white rounded-2xl shadow p-4 flex items-center gap-3 flex-1 min-w-[250px] max-w-sm justify-center">
          <MapPin className="text-orange-500" />
          <div>
            <p className="font-semibold">{event.location}</p>
            <p className="text-gray-500 text-sm capitalize">{event.mode}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 flex items-center gap-3 flex-1 min-w-[250px] max-w-sm justify-center">
          <Users className="text-green-600" />
          <div>
            <p className="font-semibold">{event.speakers.length}</p>
            <p className="text-gray-500 text-sm">Speakers</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4 flex items-center gap-3 flex-1 min-w-[250px] max-w-sm justify-center">
          <Clock className="text-blue-600" />
          <div>
            <p className="font-semibold">{Math.ceil(event.duration/24)} {event.duration>=24?"days":"day"}</p>
            <p className="text-gray-500 text-sm">Duration</p>
          </div>
        </div>

        {/* 🕓 Timings Card */}
        {event.timings && (
          <div className="bg-white rounded-2xl shadow p-4 flex items-center gap-3 flex-1 min-w-[250px] max-w-sm justify-center">
            <Calendar className="text-purple-600" />
            <div>
              <p className="font-semibold">{event.timings}</p>
              <p className="text-gray-500 text-sm">Timings</p>
            </div>
          </div>
        )}
      </div>

      {/* Seat Availability */}
      {event.seats && (
        <div className="w-full px-10 mt-10">
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">Seat Availability</h2>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className="bg-green-500 h-4 transition-all"
              style={{ width: `${seatPercent}%` }}
            ></div>
          </div>
          <p className="text-gray-700 mt-2">
            {seatsLeft} seats left out of {event.seats}
          </p>
        </div>
      )}

      {/* About Section */}
      <section className="w-full px-10 mt-10">
        <div className="flex items-center space-x-2 mb-6">
          <Logs className="text-3xl align-middle" />
          <h2 className="text-2xl font-bold text-gray-800">About the Event</h2>
        </div>
        <p className="text-gray-700 leading-relaxed whitespace-pre-line max-w-6xl">
          {event.about}
        </p>
      </section>

      {/* Benefits Section */}
      {event.benefits.length > 0 && (
        <section className="w-full mx-auto px-10 mt-10">
          <div className="flex items-center space-x-2 mb-6">
            <Logs className="text-3xl align-middle" />
            <h2 className="text-2xl font-bold text-gray-800">Benefits</h2>
          </div>
          <ul className="flex flex-col gap-2 pl-5 list-disc text-gray-700 max-w-4xl">
            {event.benefits.map((benefit, index) => (
              <li key={index}>{benefit}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Speakers Section */}
      {event.speakers.length > 0 && (
        <section className="w-full mx-auto mt-12 px-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Speakers</h2>

          <div className="flex flex-wrap justify-center gap-8 mb-6">
            {event.speakers.map((speaker, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow hover:shadow-lg transition 
                           p-5 flex flex-col items-center text-center w-80"
              >
                <img
                  src={speaker.profilepic}
                  alt={speaker.name}
                  className="w-32 h-32 rounded-full object-cover mb-4"
                />
                <h3 className="text-lg font-semibold">{speaker.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{speaker.tags.join(", ")}</p>
                {speaker.linkedin && (
                  <a href={speaker.linkedin} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="text-blue-700 hover:text-blue-800 mt-2" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 🏢 Partners Section */}
      {event.partners.length > 0 && (
        <section className="w-full mt-16 px-10 py-10 bg-gray-100 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center flex items-center justify-center gap-2">
            <Building2 className="text-indigo-600" /> Our Partners
          </h2>
          <div className="flex flex-wrap justify-center gap-8 items-center">
            {event.partners.map((partner, i) => (
              <div key={i} className="flex flex-col items-center">
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="w-32 h-32 object-contain mb-2 transition-transform hover:scale-105"
                />
                <p className="font-semibold text-gray-700">{partner.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="bg-black text-gray-300 py-6 text-center mt-auto">
        <p>© {new Date().getFullYear()} Eventure. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default EventDetails;
