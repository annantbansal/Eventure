import React from 'react'
import Loading from '../components/Loading'
import { useParams } from 'react-router-dom'
import { Linkedin, Github, Code2, Anchor, Hash, Terminal } from "lucide-react";
import { useState,useEffect } from 'react';
import axios from 'axios';
const platformMeta = {
  linkedin: { Icon: Linkedin, label: "LinkedIn" },
  github: { Icon: Github, label: "GitHub" },
  leetcode: { Icon: Code2, label: "LeetCode" },
  gfg: { Icon: Anchor, label: "GeeksforGeeks" },
  codeforces: { Icon: Hash, label: "Codeforces" },
  hackerrank: { Icon: Terminal, label: "HackerRank" },
  portfolio: { Icon: Anchor, label: "Portfolio" },
};
const StudentProfileRead = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/search/${id}`,{headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}
        );
        if (data.success) setProfile(data.student);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);
  if (loading) return <Loading />;
  if (!profile)
    return <p className="text-center text-gray-500 mt-8">Student not found</p>;
  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-6 bg-slate-50 overflow-y-auto scrollbar-hide">
        <div className="relative w-full h-60 bg-gray-200 rounded-xl">
          {profile.heroImage ? (
            <img
              src={profile.heroImage||"https://placehold.co/600x400"}
              alt=""
              className="w-full h-full object-cover rounded-xl"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl" />
          )}
          <div className="absolute -bottom-16 sm:left-8 left-1/2 max-sm:-translate-x-1/2">
            <img
              src={profile.profilePic||"https://placehold.co/"}
              alt=""
              className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
            />
          </div>
        </div>

        <div className="mt-20 bg-white rounded-xl shadow p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              {profile.name}
            </h1>
            <p className="text-sm text-gray-500">@{profile.rollno}</p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">About</h3>
            <p className="text-gray-700 whitespace-pre-line">
              {profile.bio || "No bio added."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="px-4 py-2 bg-indigo-50 rounded-lg">
              <p className="text-xs text-indigo-600">Year</p>
              <p className="font-medium">{profile.year}</p>
            </div>
            <div className="px-4 py-2 bg-green-50 rounded-lg">
              <p className="text-xs text-green-600">Branch</p>
              <p className="font-medium">{profile.branch}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.interests?.map((it, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-purple-100 rounded-full text-sm"
                >
                  {it}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Profiles & Links
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.keys(platformMeta)
                .map((key) => {
                  const url = profile.links?.[key];
                  if (!url) return null;
                  const { Icon, label } = platformMeta[key];
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-4 py-2 rounded-lg shadow hover:shadow-lg bg-white"
                    >
                      <div className="p-2 rounded-full bg-indigo-50">
                        <Icon className="w-5 h-5 text-indigo-600" />
                      </div>
                      <p className="font-medium">{label}</p>
                    </a>
                  );
                })
                .filter(Boolean)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentProfileRead
