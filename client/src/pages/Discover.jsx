import axios from 'axios';
import React from 'react'
import { useEffect } from 'react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const Discover = () => {
  const [filters,setFilters]=useState({
    name:"",
    rollno:"",
    branch:"",
    year:"",
    email:"",
    phone:"",
  });
  const [students,setStudents]=useState([]);
  const [loading,setLoading]=useState(false);
  const fetchStudents=async()=>{
    try {
      setLoading(true);
      const params=Object.fromEntries(Object.entries(filters).filter(([_,v])=>v.trim()!==""));
      const {data}=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/dashboard/search`,{params,headers:{Authorization:`Bearer ${localStorage.getItem('token')}`,},});
      if(data.success) setStudents(data.students);
      else toast.error("Failed To Load Search");
    } catch (error) {
      console.log(error);
      toast.error("Search Failed!");
    }finally{
      setLoading(false);
    }
  }
  useEffect(()=>{
    fetchStudents();
  },[]);
  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className='flex-1 p-6 bg-slate-50 overflow-y-auto scrollbar-hide'>
     <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
        Search Students
      </h2>

      <div className="bg-white rounded-xl shadow p-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Object.keys(filters).map((key) =>
            key === "branch" || key === "year" ? (
              <select
                key={key}
                value={filters[key]}
                onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
                className="p-3 border rounded w-full"
              >
                <option value="">{key.charAt(0).toUpperCase() + key.slice(1)}</option>
                {key === "branch" &&
                  ["CSE", "IT", "ECE", "ME", "CE", "EN"].map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                {key === "year" &&
                  ["1st", "2nd", "3rd", "4th"].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
              </select>
            ) : (
              <input
                key={key}
                type="text"
                placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                value={filters[key]}
                onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
                className="p-3 border rounded w-full"
              />
            )
          )}
        </div>

        <button
          onClick={fetchStudents}
          disabled={loading}
          className="mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-600 hover:to-purple-700"
        >
          <Search className="w-5 h-5" /> {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {students.map((s) => (
          <Link
            key={s._id}
            to={`/student/profile/${s._id}`}
            className="bg-white rounded-xl shadow hover:shadow-lg transition p-4 text-center group"
          >
            <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-3">
              {s.profilePic ? (
                <img src={s.profilePic} alt="" className="object-cover w-full h-full" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-600">
                  {s.name ? s.name[0].toUpperCase() : "?"}
                </div>
              )}
            </div>
            <h3 className="font-semibold text-gray-800 group-hover:text-indigo-600 transition">
              {s.name}
            </h3>
            <p className="text-sm text-gray-500">{s.branch}</p>
            <p className="text-xs text-gray-400">{s.year}</p>
          </Link>
        ))}
      </div>

      {!loading && !students.length && (
        <p className="text-center text-gray-500 mt-8">No students found.</p>
      )}
      </div>
    </div>
  )
}

export default Discover;
