
import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets';
import logo from '../assets/logo.png';
import animation from '../assets/register.json'
import Lottie from 'lottie-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const { loginuser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      let url = "";
      if (mode === "login") url = "/api/auth/login";
      if (mode === "student") url = "/api/auth/signup/student";
      if (mode === "club") url = "/api/auth/signup/club";

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}${url}`,
        form
      );

      if (res.data?.token) {
        loginuser(res.data.token, res.data.role);
        toast.success("LOGIN SUCCESSFUL");

        if (res.data.role === 'student') {
          navigate('/');
        } else {
          navigate('/clubdashboard');
        }
      } else {
        toast.error("SOMETHING WENT WRONG");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className='min-h-screen max w-full h-screen flex flex-col md:flex-row overflow-x-hidden' style={{ height: '100dvh', minHeight: 0 }}>

      {/* background image - unchanged */}
      <img
        src={assets.bgImage}
        alt=""
        className='absolute top-0 left-0 w-full h-full -z-1 object-cover'
      />

      {/* Left section */}
      <div className='flex flex-1 flex-col items-start justify-between p-4 md:p-10 lg:pl-40'>

        <img src={logo} className='h-8 md:h-12 object-contain' alt="" />

        <div className='w-full'>
          <Lottie
            animationData={animation}
            loop={true}
            className='h-50 md:h-75'
          />

          <h1 className='hidden md:block text-3xl md:text-5xl md:pb-2 font-bold bg-gradient-to-r from-indigo-950 to-indigo-800 bg-clip-text text-transparent'>
            Your College, Your Community, Your Events
          </h1>

          <p className='hidden md:block text-xl md:text-3xl text-indigo-900 max-w-72 md:max-w-md'>
            Discover, join, and be part of the buzz
          </p>
        </div>

        <span className='md:h-3'></span>
      </div>

      {/* Right section */}
      <div className='flex-1 flex justify-center items-center p-2 sm:p-4 md:p-10'>

        {/* Login / Signup box */}
        <div className='bg-white shadow-xl rounded-2xl p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto'>

          {/* Tabs */}
          <div className='grid grid-cols-3 gap-2 mb-6'>

            <button
              onClick={() => setMode("login")}
              className={`min-w-0 px-2 py-2 sm:px-3 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                mode === 'login'
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Login
            </button>

            <button
              onClick={() => setMode("student")}
              className={`min-w-0 px-2 py-2 sm:px-3 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                mode === 'student'
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Student Signup
            </button>

            <button
              onClick={() => setMode("club")}
              className={`min-w-0 px-2 py-2 sm:px-3 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                mode === 'club'
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Club Signup
            </button>

          </div>

          <form onSubmit={handleSubmit} className='flex flex-col gap-3'>

            {mode === 'student' && (
              <>
                <input
                  type="text"
                  name='name'
                  placeholder='Full Name'
                  onChange={handleChange}
                  className='border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500'
                  required
                />

                <input
                  type="email"
                  name='email'
                  placeholder='Email'
                  onChange={handleChange}
                  className='border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500'
                  required
                />

                <input
                  type="text"
                  name='phone'
                  placeholder='Phone'
                  onChange={handleChange}
                  className='border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500'
                  required
                />

                <input
                  type="text"
                  name='rollno'
                  placeholder='Roll Number'
                  onChange={handleChange}
                  className='border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500'
                  required
                />

                <label className='block font-medium text-sm sm:text-base'>
                  Year:
                </label>

                <select
                  name="year"
                  onChange={handleChange}
                  className='border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500'
                  required
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>

                <label className='block font-medium text-sm sm:text-base'>
                  Branch:
                </label>

                <select
                  name="branch"
                  onChange={handleChange}
                  className="border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">Select Branch</option>
                  <option value="IT">IT</option>
                  <option value="CSE">CSE</option>
                  <option value="CS">CS</option>
                  <option value="CSIT">CSIT</option>
                  <option value="CSE AI&ML">CSE AI&ML</option>
                  <option value="CSE AI">CSE AI</option>
                  <option value="CSE CS">CSE CS</option>
                  <option value="ME">ME</option>
                  <option value="EEE">EEE</option>
                  <option value="ECE">ECE</option>
                </select>
              </>
            )}

            {mode === "club" && (
              <>
                <input
                  type="text"
                  name="clubName"
                  placeholder="Club Name"
                  onChange={handleChange}
                  className="border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500"
                  required
                />

                <input
                  type="email"
                  name="clubEmail"
                  placeholder="Club Email"
                  onChange={handleChange}
                  className="border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500"
                  required
                />
              </>
            )}

            {mode === "login" && (
              <>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  onChange={handleChange}
                  className="border p-3 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500"
                  required
                />
              </>
            )}

            {/* Password field with eye icon - unchanged functionality */}
            <div className="relative w-full">

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                onChange={handleChange}
                className="border p-3 pr-11 rounded-lg w-full text-sm sm:text-base outline-none focus:border-indigo-500"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>

            </div>

            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg mt-2 font-medium hover:opacity-95 transition-opacity w-full"
            >
              {mode === "login"
                ? "Login"
                : mode === "student"
                ? "Signup as Student"
                : "Signup as Club"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
