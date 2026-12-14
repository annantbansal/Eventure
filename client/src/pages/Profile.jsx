
import axios from "axios";
import {
  Calendar,
  Globe,
  Info,
  Newspaper,
  Pencil,
  Users,
  X,
  Trash2,
  ImagePlus,
  Plus,
  Linkedin,
  MapPin,
  Clock,
  CalendarDays,
  ArrowUpRight,
  CalendarCheck
} from "lucide-react";
import { Link } from "react-router-dom";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { MdMailOutline } from "react-icons/md";
import { CiPhone } from "react-icons/ci";
import React, { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import { AuthContext } from "../context/AuthContext";
import { UserContext } from "../context/UserContext";
import ImageUploadBox from "../components/ImageUploadBox";
import PostImagegrid from "../components/PostImagegrid";

const Profile = () => {
  const { role } = useContext(AuthContext);
  const { profile: club, refreshProfile, setProfile, loadingProfile } =
    useContext(UserContext);

  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [linksInput, setLinksInput] = useState({
    instagram: "",
    linkedin: "",
    website: "",
  });

  const [posts, setPosts] = useState([]);
  const [caption, setCaption] = useState("");
  const [postImages, setPostImages] = useState([]);
  const [posting, setPosting] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);

  // Team and Members management states
  const [teamEditOpen, setTeamEditOpen] = useState(false);
  const [teamSaving, setTeamSaving] = useState(false);
  const [coreTeamInput, setCoreTeamInput] = useState([]);
  const [membersInput, setMembersInput] = useState([]);

  const modalRef = useRef();

  useEffect(() => {
    if (club) {
      setNameInput(club.clubName || "");
      setDescInput(club.description || "");
      setLinksInput(club.links || {
        instagram: "",
        linkedin: "",
        website: "",
      });
      setPhoneInput(club.phone || "");
    }
  }, [club]);

  const openEditModal = () => {
    setHeroImageFile(null);
    setLogoFile(null);
    setEditOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    const form = new FormData();
    form.append("clubName", nameInput);
    form.append("description", descInput);
    form.append("phone", phoneInput);
    form.append("links", JSON.stringify(linksInput));

    if (heroImageFile) form.append("heroImage", heroImageFile);
    if (logoFile) form.append("logo", logoFile);

    try {
      const { data } = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/profile/update`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success("Profile Updated!");
        setProfile(data.club);
        refreshProfile();
        setEditOpen(false);
      }
    } catch (error) {
      toast.error("Update Failed!");
    }
  };

  const TABS = [
    { id: "posts", icon: Newspaper, label: "Posts" },
    { id: "about", icon: Info, label: "About" },
    { id: "team", icon: Users, label: "Team" },
    { id: "members", icon: Users, label: "Members" },
    { id: "events", icon: Calendar, label: "Events" },
  ];

  const fetchPosts = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/posts`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (data.success) {
        setPosts(data.posts);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);
  const fetchEvents = async () => {
  try {
    setEventsLoading(true);

    const token = localStorage.getItem("token");

    const { data } = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/events`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (data.success) {
      setEvents(data.events || []);
    }

  } catch (error) {
    console.log(error);
    toast.error("Unable to fetch club events");
  } finally {
    setEventsLoading(false);
  }
};
useEffect(() => {
  if (activeTab === "events") {
    fetchEvents();
  }
}, [activeTab]);

  const handleCreatePost = async () => {
    try {
      setPosting(true);
      const token = localStorage.getItem("token");
      const form = new FormData();

      form.append("caption", caption);
      postImages.forEach(img => {
        form.append("images", img);
      });

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/post`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (data.success) {
        toast.success(data.message);
        setCaption("");
        setPostImages([]);
        setCreatePostOpen(false);
        fetchPosts();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create post");
    } finally {
      setPosting(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Delete the post?")) return;

    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/post/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (data.success) {
        toast.success(data.message);
        fetchPosts();
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message);
    }
  };

  // Open Team and Members management modal
  const openTeamEditModal = () => {
    setCoreTeamInput(
      (club.coreTeam || []).map(person => ({
        name: person.name || "",
        designation: person.designation || "",
        email: person.email || "",
        profileLink: person.profileLink || ""
      }))
    );

    setMembersInput(
      (club.members || []).map(member => ({
        name: member.name || "",
        email: member.email || ""
      }))
    );

    setTeamEditOpen(true);
  };

  // Add a new core team member
  const addCoreTeamMember = () => {
    setCoreTeamInput(prev => [
      ...prev,
      {
        name: "",
        designation: "",
        email: "",
        profileLink: ""
      }
    ]);
  };

  // Update core team member field
  const updateCoreTeamMember = (index, field, value) => {
    setCoreTeamInput(prev =>
      prev.map((person, i) =>
        i === index ? { ...person, [field]: value } : person
      )
    );
  };

  // Remove core team member
  const removeCoreTeamMember = (index) => {
    setCoreTeamInput(prev => prev.filter((_, i) => i !== index));
  };

  // Add a normal member
  const addMember = () => {
    setMembersInput(prev => [
      ...prev,
      {
        name: "",
        email: ""
      }
    ]);
  };

  // Update normal member field
  const updateMember = (index, field, value) => {
    setMembersInput(prev =>
      prev.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  // Remove normal member
  const removeMember = (index) => {
    setMembersInput(prev => prev.filter((_, i) => i !== index));
  };

  // Save both arrays to backend
  const handleSaveTeam = async () => {
    // Validate core team
    for (const person of coreTeamInput) {
      if (
        !person.name.trim() ||
        !person.designation.trim() ||
        !person.email.trim()
      ) {
        toast.error("Fill all required core team details");
        return;
      }
    }

    // Validate normal members
    for (const member of membersInput) {
      if (!member.name.trim() || !member.email.trim()) {
        toast.error("Every member must have a name and email");
        return;
      }
    }

    try {
      setTeamSaving(true);

      const token = localStorage.getItem("token");

      const { data } = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/profile/updateteam`,
        {
          coreTeam: coreTeamInput,
          members: membersInput
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (data.success) {
        toast.success(data.message || "Team updated successfully");

        // Update local profile immediately
        setProfile(prev => ({
          ...prev,
          coreTeam: data.coreTeam,
          members: data.members
        }));

        refreshProfile();
        setTeamEditOpen(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Unable to update team and members"
      );
    } finally {
      setTeamSaving(false);
    }
  };

  if (loadingProfile) return <Loading />;

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-1.5 sm:p-3 md:p-6 bg-slate-50 overflow-y-auto scrollbar-hide">

        {/* HERO SECTION */}
        <div className="relative w-full h-40 sm:h-50 md:h-60 bg-gray-200 rounded-xl">
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            {club.heroImage ? (
              <img
                src={club.heroImage}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
            )}
          </div>

          {/* Logo */}
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 sm:left-8 sm:translate-x-0 z-20">
            {club.logo ? (
              <img
                src={club.logo}
                className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 shadow-lg flex items-center justify-center text-3xl font-bold text-white">
                {club.clubName?.[0]?.toUpperCase() || "C"}
              </div>
            )}
          </div>
        </div>

        {/* WHITE CARD */}
        <div className="mt-20 bg-white p-6 rounded-xl shadow space-y-2.5 sm:space-y-4 md:space-y-6">
          <div className="flex items-center justify-between">
            <h1 className=" text-2xl md:text-3xl font-extrabold text-gray-800">
              {club.clubName}
            </h1>

            {role === "club" && (
              <button
                onClick={openEditModal}
                className="flex items-center gap-2 px-3 md:px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg"
              >
                <Pencil className="w-4 h-4" /> Edit
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 md:gap-3 overflow-x-auto pb-1 md:pb-2 scrollbar-hide">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl transition
                    ${active ? "bg-indigo-50 text-indigo-700" : "text-gray-500 hover:bg-gray-100"}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ABOUT TAB */}
          {activeTab === "about" && (
            <div>
              <h3 className="text-xl font-semibold mb-2">About</h3>

              <p className="text-gray-700 whitespace-pre-line">
                {club.description || "No description available."}
              </p>

              {(club.links && Object.keys(club.links).some(k => club.links[k])) && (
                <div className="pt-4">
                  <h4 className="text-lg font-semibold mb-3">Social Links</h4>

                  <div className="flex flex-wrap gap-4">
                    {club.links.instagram && (
                      <a
                        href={club.links.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
                      >
                        <FaInstagram className="w-5 h-5" />
                        Instagram
                      </a>
                    )}

                    {club.links.linkedin && (
                      <a
                        href={club.links.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                      >
                        <FaLinkedinIn className="w-5 h-5" />
                        LinkedIn
                      </a>
                    )}

                    {club.links.website && (
                      <a
                        href={club.links.website}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition"
                      >
                        <Globe className="w-5 h-5" />
                        Website
                      </a>
                    )}
                  </div>

                  {(club.phone || club.clubEmail) && (
                    <div className="pt-6">
                      <h4 className="text-lg font-semibold mb-3">Contact Us</h4>

                      <div className="flex flex-col gap-3">
                        {club.phone && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-50 text-indigo-700">
                            <CiPhone className="w-5 h-5" />
                            <span>{club.phone}</span>
                          </div>
                        )}

                        {club.clubEmail && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 text-green-700">
                            <MdMailOutline className="w-5 h-5" />
                            <span>{club.clubEmail}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TEAM TAB */}
          {activeTab === "team" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    Core Team
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Meet the people leading the club
                  </p>
                </div>

                {role === "club" && (
                  <button
                    onClick={openTeamEditModal}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:opacity-90"
                  >
                    <Pencil className="w-4 h-4" />
                    Manage Team
                  </button>
                )}
              </div>

              {club.coreTeam?.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {club.coreTeam.map((person, index) => (
                    <div
                      key={person._id || index}
                      className="p-5 border border-gray-200 rounded-xl bg-white hover:shadow-md transition"
                    >
                      <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg mb-3">
                        {person.name?.charAt(0)?.toUpperCase() || "?"}
                      </div>

                      <h4 className="font-semibold text-gray-800">
                        {person.name}
                      </h4>

                      <p className="text-sm text-indigo-600 font-medium mt-1">
                        {person.designation}
                      </p>

                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-3 break-all">
                        <MdMailOutline className="w-4 h-4 shrink-0" />
                        <a
                          href={`mailto:${person.email}`}
                          className="hover:text-indigo-600"
                        >
                          {person.email}
                        </a>
                      </div>

                      {person.profileLink && (
                        <a
                          href={person.profileLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 mt-3 text-sm text-indigo-600 hover:text-indigo-800"
                        >
                          <Linkedin className="w-4 h-4" />
                          View Profile
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed">
                  <Users className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 font-medium">
                    No core team members added yet
                  </p>
                  {role === "club" && (
                    <p className="text-sm text-gray-500 mt-1">
                      Use Manage Team to add your core team.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* MEMBERS TAB */}
          {activeTab === "members" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    Club Members
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {club.members?.length || 0} members
                  </p>
                </div>

                {role === "club" && (
                  <button
                    onClick={openTeamEditModal}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:opacity-90"
                  >
                    <Pencil className="w-4 h-4" />
                    Manage Members
                  </button>
                )}
              </div>

              {club.members?.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {club.members.map((member, index) => (
                    <div
                      key={member._id || index}
                      className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:shadow-sm transition"
                    >
                      <div className="w-11 h-11 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold">
                        {member.name?.charAt(0)?.toUpperCase() || "?"}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 truncate">
                          {member.name}
                        </p>
                        <p className="text-sm text-gray-500 break-all">
                          {member.email || "Email not available"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed">
                  <Users className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 font-medium">
                    No members added yet
                  </p>
                  {role === "club" && (
                    <p className="text-sm text-gray-500 mt-1">
                      Use Manage Members to add club members.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          
{/* EVENTS TAB */}
{activeTab === "events" && (
  <div className="space-y-6">

    {/* Header */}
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h3 className="text-xl font-semibold text-gray-800">
          Club Events
        </h3>

        <p className="text-sm text-gray-500 mt-1">
          Explore events organized by {club.clubName}
        </p>
      </div>

      <div className="px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 font-medium text-sm">
        {events.length} {events.length === 1 ? "Event" : "Events"}
      </div>
    </div>

    {/* Loading */}
    {eventsLoading ? (
      <div className="py-16 flex justify-center">
        <Loading />
      </div>
    ) : events.length === 0 ? (

      /* Empty State */
      <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-gray-300">

        <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />

        <h3 className="text-lg font-semibold text-gray-700">
          No Events Yet
        </h3>

        <p className="text-sm text-gray-500 mt-2">
          {role === "club"
            ? "Events organized by your club will appear here."
            : "This club hasn't organized any events yet."}
        </p>

      </div>

    ) : (

      /* Events Grid */
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">

        {[...events]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((event) => {

            const isUpcoming = new Date(event.date) >= new Date();

            return (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >

                {/* Event Image */}
                <div className="relative h-48 overflow-hidden bg-gray-100">

                  <img
                    src={event.heroimage}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Status */}
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold ${
                      isUpcoming
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-800/80 text-white"
                    }`}
                  >
                    {isUpcoming ? "Upcoming" : "Completed"}
                  </span>

                  {/* Mode */}
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/90 text-gray-700 text-xs font-semibold capitalize">
                    {event.mode}
                  </span>

                </div>

                {/* Event Information */}
                <div className="p-5 space-y-3">

                  <div className="flex items-start justify-between gap-2">

                    <h3 className="text-lg font-bold text-gray-800 line-clamp-2 group-hover:text-indigo-600 transition">
                      {event.title}
                    </h3>

                    <ArrowUpRight className="w-5 h-5 text-gray-400 shrink-0 group-hover:text-indigo-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition" />

                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />

                    <span>
                      {new Date(event.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-red-500 shrink-0" />

                    <span className="truncate">
                      {event.location}
                    </span>
                  </div>

                  {/* Duration */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-blue-500 shrink-0" />

                    <span>
                      {Math.ceil(event.duration / 24)}{" "}
                      {event.duration >= 24 ? "Days" : "Day"}
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">

                    <span className="text-sm font-medium text-indigo-600">
                      View Event Details
                    </span>

                    <ArrowUpRight className="w-4 h-4 text-indigo-600" />

                  </div>

                </div>

              </Link>
            );
          })}

      </div>
    )}

  </div>
)}


          {/* POSTS TAB */}
          {activeTab === "posts" && (
            <div className="space-y-3 md:space-y-5">

              <div
                className={`bg-white border border-gray-200 shadow-sm overflow-hidden
                  ${createPostOpen
                    ? "rounded-2xl py-3 px-5"
                    : "rounded-full py-2 px-3"
                  }`}
              >
                {createPostOpen ? (
                  <>
                    <h2 className="text-lg font-semibold mb-3">
                      Create Post
                    </h2>

                    <textarea
                      rows={4}
                      autoFocus
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Share an update..."
                      className="w-full resize-none outline-none border rounded-xl p-3"
                    />

                    <label className="inline-flex items-center gap-2 px-4 py-2 mt-4 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 cursor-pointer transition">
                      <ImagePlus className="w-5 h-5" />
                      <span>Photos</span>

                      <input
                        hidden
                        multiple
                        accept="image/*"
                        type="file"
                        onChange={(e) => {
                          const newFiles = Array.from(e.target.files);

                          setPostImages(prev => {
                            const updated = [...prev, ...newFiles];
                            return updated.slice(0, 5);
                          });

                          e.target.value = "";
                        }}
                      />
                    </label>

                    {postImages.length > 0 && (
                      <div className="grid grid-cols-3 gap-3 mt-4">
                        {postImages.map((img, index) => (
                          <img
                            key={index}
                            src={URL.createObjectURL(img)}
                            className="h-28 rounded-lg object-cover w-full"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex justify-end gap-3 mt-5">
                      <button
                        onClick={() => {
                          setCreatePostOpen(false);
                          setCaption("");
                          setPostImages([]);
                        }}
                        className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                      >
                        Cancel
                      </button>

                      <button
                        onClick={handleCreatePost}
                        disabled={posting}
                        className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                      >
                        {posting ? "Posting..." : "Post"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div
                    onClick={() => setCreatePostOpen(true)}
                    className="flex items-center gap-3 cursor-text"
                  >
                    {/* {club.logo ? (
                      <img
                        src={club.logo}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                        {club.clubName?.charAt(0)}
                      </div>
                    )} */}

                    <div className="flex-1 text-gray-500">
                      Share an update...
                    </div>

                    <ImagePlus className="w-5 h-5 text-indigo-600" />
                  </div>
                )}
              </div>

              <div className="space-y-3 md:space-y-5">
                {posts.length === 0 ? (
                  <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
                    No posts yet
                  </div>
                ) : (
                  posts.map((post) => (
                    <div
                      key={post._id}
                      className="bg-white rounded-xl shadow-sm border-amber-50 p-2 sm:p-4 md:p-5"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-3">
                          {club.logo ? (
                            <img
                              src={club.logo}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                              {club.clubName?.charAt(0)}
                            </div>
                          )}

                          <div>
                            <h3 className="font-semibold">
                              {club.clubName}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeletePost(post._id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      {post.caption && (
                        <p className="mt-4 whitespace-pre-wrap text-gray-700">
                          {post.caption}
                        </p>
                      )}

                      {post.images?.length > 0 && (
                        <PostImagegrid images={post.images} />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* EDIT CLUB PROFILE MODAL */}
        {editOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backdropFilter: "blur(6px)" }}
            onMouseDown={(e) => {
              if (modalRef.current && !modalRef.current.contains(e.target))
                setEditOpen(false);
            }}
          >
            <div className="absolute inset-0 bg-black/30" />

            <div
              ref={modalRef}
              className="relative z-60 w-full max-w-3xl bg-white rounded-xl shadow-2xl p-6 flex flex-col max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  Edit Club Profile
                </h3>

                <button
                  onClick={() => setEditOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-md"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="font-medium">Club Name</label>
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full p-3 border rounded-md mt-1"
                  />
                </div>

                <div>
                  <textarea
                    rows={3}
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="w-full p-3 border rounded-md mt-1"
                  />
                </div>

                <div>
                  <label className="font-medium">Phone</label>
                  <input
                    placeholder="Phone Number"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full p-3 border rounded-md"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <ImageUploadBox
                    id="hero"
                    file={heroImageFile}
                    setFile={setHeroImageFile}
                    label="Upload Hero Image"
                  />

                  <ImageUploadBox
                    id="logo"
                    file={logoFile}
                    setFile={setLogoFile}
                    label="Upload Club Logo"
                  />
                </div>

                <div className="space-y-3">
                  <label className="font-medium">Social Links</label>

                  <input
                    placeholder="Instagram URL"
                    value={linksInput.instagram || ""}
                    onChange={(e) =>
                      setLinksInput({
                        ...linksInput,
                        instagram: e.target.value
                      })
                    }
                    className="w-full p-3 border rounded-md"
                  />

                  <input
                    placeholder="LinkedIn URL"
                    value={linksInput.linkedin || ""}
                    onChange={(e) =>
                      setLinksInput({
                        ...linksInput,
                        linkedin: e.target.value
                      })
                    }
                    className="w-full p-3 border rounded-md"
                  />

                  <input
                    placeholder="Website URL"
                    value={linksInput.website || ""}
                    onChange={(e) =>
                      setLinksInput({
                        ...linksInput,
                        website: e.target.value
                      })
                    }
                    className="w-full p-3 border rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TEAM AND MEMBERS MANAGEMENT MODAL */}
        {teamEditOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            style={{ backdropFilter: "blur(6px)" }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setTeamEditOpen(false);
              }
            }}
          >
            <div className="absolute inset-0 bg-black/40" />

            <div className="relative z-60 w-full max-w-4xl bg-white rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">

              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Manage Team & Members
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Add, edit or remove your club members
                  </p>
                </div>

                <button
                  onClick={() => setTeamEditOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* CORE TEAM */}
              <div className="mb-8">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800">
                      Core Team
                    </h4>
                    <p className="text-sm text-gray-500">
                      Leadership and office bearers
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addCoreTeamMember}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Add Person
                  </button>
                </div>

                {coreTeamInput.length === 0 && (
                  <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed text-gray-500 text-sm">
                    No core team members added.
                  </div>
                )}

                <div className="space-y-4">
                  {coreTeamInput.map((person, index) => (
                    <div
                      key={index}
                      className="relative border border-gray-200 rounded-xl p-4 bg-slate-50"
                    >
                      <div className="flex justify-between items-center mb-3">
                        <p className="font-semibold text-gray-700">
                          Core Team Member {index + 1}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeCoreTeamMember(index)}
                          className="flex items-center gap-1 text-red-500 hover:text-red-700 text-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </button>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Full Name *"
                          value={person.name}
                          onChange={(e) =>
                            updateCoreTeamMember(index, "name", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />

                        <input
                          type="text"
                          placeholder="Designation * (e.g. President)"
                          value={person.designation}
                          onChange={(e) =>
                            updateCoreTeamMember(index, "designation", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />

                        <input
                          type="email"
                          placeholder="Email Address *"
                          value={person.email}
                          onChange={(e) =>
                            updateCoreTeamMember(index, "email", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />

                        <input
                          type="url"
                          placeholder="Profile Link (Optional)"
                          value={person.profileLink}
                          onChange={(e) =>
                            updateCoreTeamMember(index, "profileLink", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* NORMAL MEMBERS */}
              <div className="mb-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800">
                      Club Members
                    </h4>
                    <p className="text-sm text-gray-500">
                      Complete list of club members
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addMember}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-sm font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Add Member
                  </button>
                </div>

                {membersInput.length === 0 && (
                  <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed text-gray-500 text-sm">
                    No club members added.
                  </div>
                )}

                <div className="space-y-3">
                  {membersInput.map((member, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row gap-3 items-start sm:items-center border border-gray-200 rounded-xl p-3"
                    >
                      <div className="flex-1 grid sm:grid-cols-2 gap-3 w-full">
                        <input
                          type="text"
                          placeholder="Member Name *"
                          value={member.name}
                          onChange={(e) =>
                            updateMember(index, "name", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />

                        <input
                          type="email"
                          placeholder="Email Address *"
                          value={member.email}
                          onChange={(e) =>
                            updateMember(index, "email", e.target.value)
                          }
                          className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => removeMember(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        title="Remove member"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() => setTeamEditOpen(false)}
                  disabled={teamSaving}
                  className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveTeam}
                  disabled={teamSaving}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:opacity-90 disabled:opacity-60"
                >
                  {teamSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;
