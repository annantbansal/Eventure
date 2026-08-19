import React, { useContext, useState } from 'react'
import {assets} from '../assets/assets';
import logo from '../assets/logo.png';
import animation from '../assets/register.json'
import Lottie from 'lottie-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
const Login = () => {
  const [mode,setMode]=useState("login");
  const [form,setForm]=useState({});
  const [error,setError]=useState("");
  const handleChange=(e)=>{
    setForm({...form,[e.target.name]:e.target.value});
  };
  const {loginuser}=useContext(AuthContext);
  const navigate=useNavigate();
  const handleSubmit=async(e)=>{
    e.preventDefault();
    setError("");
    try {
      let url="";
      if (mode === "login") url = "/api/auth/login";
      if (mode === "student") url = "/api/auth/signup/student";
      if (mode === "club") url = "/api/auth/signup/club";
      const res=await axios.post(`${import.meta.env.VITE_BACKEND_URL}${url}`,form);
      if(res.data?.token){
        loginuser(res.data.token,res.data.role);
        toast.success("LOGIN SUCCESSFUL");
        if(res.data.role==='student'){
          navigate('/');
        }else{
          navigate('/clubdashboard');
        }
      }
      else{
        toast.error("SOMETHING WENT WRONG");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message||"Something went wrong");
    }
  }
  return (
    <div className='min-h-screen flex flex-col md:flex-row overflow-y-hidden'>
      {/* background image */}
      <img src={assets.bgImage} alt="" className='absolute top-0 left-0 w-full h-full -z-1 object-cover' />


      <div className='flex flex-1  flex-col items-start justify-between p-6 md:p-10 lg:pl-40'>
        <img src={logo} className='h-12  object-contain' alt="" />
        <div>
            <Lottie animationData={animation} loop={true} className='h-75'></Lottie>
            <h1 className='text-3xl md:text-5xl md:pb-2 font-bold bg-gradient-to-r from-indigo-950 to-indigo-800 bg-clip-text text-transparent'>
            Your College, Your Community, Your Events</h1>
            <p className='text-xl md:text-3xl text-indigo-900 max-w-72 md:max-w-md'>Discover, join, and be part of the buzz</p>
        </div>
        
            <span className='md:h-3'></span>
      </div>


      <div className='flex-1 flex justify-center items-center p-6 sm:p-10'>
            {/* login signup box */}
            <div className='bg-white shadow-xl rounded-2xl p-6 w-full overflow-y-auto max-w-md'>
              <div className='flex justify-around mb-6'>
                  <button onClick={()=>setMode("login")} className={`px-3 py-1 rounded-md ${mode==='login'?"bg-gradient-to-r from-indigo-500 to-purple-600 text-white":"bg-gray-200"}`}>Login</button>
                  <button onClick={()=>setMode("student")} className={`px-3 py-1 rounded-md ${mode==='student'?"bg-gradient-to-r from-indigo-500 to-purple-600 text-white":"bg-gray-200"}`}>Student Signup</button>
                  <button onClick={()=>setMode("club")} className={`px-3 py-1 rounded-md ${mode==='club'?"bg-gradient-to-r from-indigo-500 to-purple-600 text-white":"bg-gray-200"}`}>Club Signup</button>
              </div>

              <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
                  {mode==='student' &&<>
                  <input type="text" name='name' placeholder='Full Name' onChange={handleChange} className='border p-2 rounded' required/>
                  <input type="email" name='email' placeholder='Email' onChange={handleChange} className='border p-2 rounded' required />
                  <input type="text" name='phone' placeholder='Phone' onChange={handleChange} className='border p-2 rounded' required />
                  <input type="text" name='rollno' placeholder='Roll Number' onChange={handleChange} className='border p-2 rounded' required />
                  <label className='block font-medium'>Year:</label>
                  <select name="year" onChange={handleChange} className='border p-2 rounded' required>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                  <label className='block font-medium'>Branch:</label>
                  <select
                    name="branch"
                    onChange={handleChange}
                    className="border p-2 rounded w-full"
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
                  </>}
                  {mode === "club" && (
              <>
                <input
                  type="text"
                  name="clubName"
                  placeholder="Club Name"
                  onChange={handleChange}
                  className="border p-2 rounded"
                  required
                />
                <input
                  type="email"
                  name="clubEmail"
                  placeholder="Club Email"
                  onChange={handleChange}
                  className="border p-2 rounded"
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
                  className="border p-2 rounded"
                  required
                />
              </>
            )}
            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              className="border p-2 rounded"
              required
            />

            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-2 rounded mt-2"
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
  )
}

export default Login;
