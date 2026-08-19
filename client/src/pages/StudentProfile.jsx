import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import ImageUploadBox from "../components/ImageUploadBox";
import {
  Github,
  Linkedin,
  Code2,
  Anchor,
  Hash,
  Terminal,
  Pencil,
  X,
} from "lucide-react";
import Loading from "../components/Loading";

const platformMeta = {
  linkedin: { Icon: Linkedin, label: "LinkedIn" },
  github: { Icon: Github, label: "GitHub" },
  leetcode: { Icon: Code2, label: "LeetCode" },
  gfg: { Icon: Anchor, label: "GeeksforGeeks" },
  codeforces: { Icon: Hash, label: "Codeforces" },
  hackerrank: { Icon: Terminal, label: "HackerRank" },
  portfolio: { Icon: Anchor, label: "Portfolio" },
};

const StudentProfile = () => {
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // form fields
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [bioInput, setBioInput] = useState("");
  const [yearInput, setYearInput] = useState("");
  const [branchInput, setBranchInput] = useState("");
  const [interestsInput, setInterestsInput] = useState([]);
  const [linksInput, setLinksInput] = useState({
    linkedin: "",
    github: "",
    leetcode: "",
    gfg: "",
    codeforces: "",
    hackerrank: "",
    portfolio: "",
  });

  const modalRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/fetch/profile`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!data.success) {
          toast.error(data.message || "Profile cannot be fetched!");
        } else {
          setProfile(data.student);
          setNameInput(data.student.name || "");
          setBioInput(data.student.bio || "");
          setYearInput(data.student.year || "");
          setBranchInput(data.student.branch || "");
          setInterestsInput(data.student.interests || []);
          setLinksInput(
            data.student.links || {
              linkedin: "",
              github: "",
              leetcode: "",
              gfg: "",
              codeforces: "",
              hackerrank: "",
              portfolio: "",
            }
          );
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const openEdit = () => {
    setHeroImageFile(null);
    setProfilePicFile(null);
    setOpen(true);
  };

  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setOpen(false);
    }
  };

  const addInterestFromInput = (v) => {
    v = v.trim();
    if (v && !interestsInput.includes(v))
      setInterestsInput((p) => [...p, v]);
  };

  const removeInterestAt = (i) =>
    setInterestsInput((p) => p.filter((_, idx) => idx !== i));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const form = new FormData();
      form.append("name", nameInput);
      form.append("bio", bioInput);
      form.append("year", yearInput);
      form.append("branch", branchInput);
      form.append("interests", JSON.stringify(interestsInput));
      form.append("links", JSON.stringify(linksInput));
      if (heroImageFile) form.append("heroImage", heroImageFile);
      if (profilePicFile) form.append("profilePic", profilePicFile);

      const res = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/profileupdate`,
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (res.data.success) {
        toast.success("Profile updated successfully!");
        setProfile(res.data.student);
        setOpen(false);
      } else toast.error(res.data.message || "Update failed");
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const renderPlatformCards = () =>
    Object.keys(platformMeta)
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
            className="flex items-center gap-3 px-4 py-2 rounded-lg shadow hover:shadow-lg transition bg-white"
          >
            <div className="p-2 rounded-full bg-indigo-50">
              <Icon className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-semibold">{label}</p>
            </div>
          </a>
        );
      })
      .filter(Boolean);

  if (loading)
    return (
        <Loading></Loading>
    );

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-6 bg-slate-50 overflow-y-auto scrollbar-hide">
        <div className="relative w-full h-60 bg-gray-200 rounded-xl">
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            {profile.heroImage ? (
              <img
                src={profile.heroImage||"https://placehold.co/600x400"}
                alt="Hero"
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
            )}
          </div>
          <div className="absolute -bottom-16 sm:left-8 left-1/2 max-sm:-translate-x-1/2 z-10">
            {profile.profilePic ? (
              <img
                src={profile.profilePic||"https://placehold.co/"}
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-gray-300 flex items-center justify-center text-2xl font-bold text-white">
                {profile.name ? profile.name[0].toUpperCase() : "U"}
              </div>
            )}
          </div>
        </div>

        <div className="mt-20 bg-white rounded-xl shadow p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">
                {profile.name || "Unnamed Student"}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                @{(profile.rollno || "").toLowerCase()}
              </p>
            </div>
            <button
              onClick={openEdit}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-800 active:scale-95 transition"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">About</h3>
            <p className="text-gray-700 whitespace-pre-line">
              {profile.bio || "No bio yet. Add something about yourself."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="px-4 py-2 bg-indigo-50 rounded-lg">
              <p className="text-xs text-indigo-600">Year</p>
              <p className="font-medium">{profile.year || "-"}</p>
            </div>
            <div className="px-4 py-2 bg-green-50 rounded-lg">
              <p className="text-xs text-green-600">Branch</p>
              <p className="font-medium">{profile.branch || "-"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.interests?.length ? (
                profile.interests.map((it, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-purple-100 rounded-full text-sm"
                  >
                    {it}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-400">
                  No interests listed
                </span>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Profiles & Links
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {renderPlatformCards()}
            </div>
            {Object.keys(platformMeta).every(
              (k) => !(profile.links && profile.links[k])
            ) && (
              <p className="text-sm text-gray-500 mt-3">
                No external links added yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ backdropFilter: "blur(6px)" }}
          onMouseDown={handleOverlayClick}
        >
          <div className="absolute inset-0 bg-black/30" />

          <div
            ref={modalRef}
            className="relative z-60 w-full max-w-3xl bg-white rounded-xl shadow-2xl p-6 flex flex-col max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Edit Profile</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-md hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 flex-1">
              <div>
                <label className="text-sm font-medium text-gray-700">Name</label>
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full mt-1 p-3 border rounded-md"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  rows={3}
                  className="w-full mt-1 p-3 border rounded-md"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Year</label>
                  <select
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    className="w-full mt-1 p-3 border rounded-md"
                  >
                    <option value="">Select</option>
                    <option>1st</option>
                    <option>2nd</option>
                    <option>3rd</option>
                    <option>4th</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Branch
                  </label>
                  <input
                    value={branchInput}
                    onChange={(e) => setBranchInput(e.target.value)}
                    className="w-full mt-1 p-3 border rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Interests
                </label>
                <input
                  placeholder="Type interest and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInterestFromInput(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="w-full mt-1 p-3 border rounded-md"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {interestsInput.map((it, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-purple-100 rounded-full flex items-center gap-2"
                    >
                      <span>{it}</span>
                      <button
                        type="button"
                        onClick={() => removeInterestAt(idx)}
                        className="text-sm text-red-500"
                      >
                        x
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.keys(platformMeta).map((k) => (
                  <div key={k}>
                    <label className="text-sm font-medium text-gray-700">
                      {platformMeta[k].label} Link
                    </label>
                    <input
                      type="url"
                      value={linksInput[k] || ""}
                      onChange={(e) =>
                        setLinksInput((p) => ({ ...p, [k]: e.target.value }))
                      }
                      className="w-full mt-1 p-3 border rounded-md"
                      placeholder="https://..."
                    />
                  </div>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <ImageUploadBox
                  id="modalHero"
                  file={heroImageFile}
                  setFile={setHeroImageFile}
                  label="Upload Hero Image"
                />
                <ImageUploadBox
                  id="modalProfile"
                  file={profilePicFile}
                  setFile={setProfilePicFile}
                  label="Upload Profile Picture"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-md border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;
