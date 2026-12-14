
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  Calendar,
  Globe,
  Info,
  Newspaper,
  Users,
  Linkedin,
  MapPin,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { MdMailOutline } from "react-icons/md";
import { CiPhone } from "react-icons/ci";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import PostImagegrid from "../components/PostImagegrid";

const ClubProfileStudent = () => {
  const { id } = useParams();

  const [club, setClub] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [activeTab, setActiveTab] = useState("posts");

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);

  // Track expanded captions independently for each post
  const [expandedPosts, setExpandedPosts] = useState({});

  const toggleCaption = (postId) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  // Tabs
  const TABS = [
    { id: "posts", icon: Newspaper, label: "Posts" },
    { id: "about", icon: Info, label: "About" },
    { id: "team", icon: Users, label: "Team" },
    { id: "members", icon: Users, label: "Members" },
    { id: "events", icon: Calendar, label: "Events" },
  ];

  // Fetch selected club profile
  const fetchClub = async () => {
    try {
      setLoadingProfile(true);

      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/public/clubs/${id}`
      );

      if (data.success) {
        setClub(data.club);
      } else {
        setClub(null);
      }
    } catch (error) {
      console.log(error);
      setClub(null);
      toast.error(
        error.response?.data?.message || "Unable to fetch club profile"
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  // Fetch posts of this particular club
  const fetchPosts = async () => {
    try {
      setPostsLoading(true);

      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/posts/${id}`
      );

      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to fetch club posts");
    } finally {
      setPostsLoading(false);
    }
  };

  // Fetch events organized by this particular club
  const fetchEvents = async () => {
    try {
      setEventsLoading(true);

      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/public/clubs/${id}/events`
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

  // Fetch profile and posts whenever club ID changes
  useEffect(() => {
    if (id) {
      fetchClub();
      fetchPosts();
    }
  }, [id]);

  // Fetch events when Events tab is opened
  useEffect(() => {
    if (activeTab === "events" && id) {
      fetchEvents();
    }
  }, [activeTab, id]);

  if (loadingProfile) {
    return <Loading />;
  }

  if (!club) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Users className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <h2 className="text-xl font-semibold text-gray-700">
            Club profile not found
          </h2>
          <p className="text-gray-500 mt-2">
            This club may not exist or its profile is unavailable.
          </p>
          <Link
            to="/student/clubs"
            className="inline-block mt-5 px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Back to Discover Clubs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-2 sm:p-4 md:p-6 bg-slate-50 overflow-y-auto scrollbar-hide">

        {/* HERO SECTION */}
        <div className="relative w-full h-60 bg-gray-200 rounded-xl">
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            {club.heroImage ? (
              <img
                src={club.heroImage}
                alt={`${club.clubName} cover`}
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
                alt={`${club.clubName} logo`}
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
        <div className="mt-20 bg-white p-6 rounded-xl shadow space-y-2 sm:space-y-4 md:space-y-6">

          {/* Club Name */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-800">
                {club.clubName}
              </h1>

              {club.category && (
                <p className="text-indigo-600 font-medium mt-1">
                  {club.category}
                </p>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 md:gap-3 overflow-x-auto pb-1 md:pb-2 scrollbar-hide">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-2 md:px-4 py-2 rounded-xl transition whitespace-nowrap
                    ${
                      active
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-gray-500 hover:bg-gray-100"
                    }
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

              {(club.links &&
                Object.keys(club.links).some((key) => club.links[key])) && (
                <div className="pt-4">
                  <h4 className="text-lg font-semibold mb-3">
                    Social Links
                  </h4>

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
                </div>
              )}

              {/* Contact Details */}
              {(club.phone || club.clubEmail) && (
                <div className="pt-6">
                  <h4 className="text-lg font-semibold mb-3">
                    Contact Us
                  </h4>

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

          {/* TEAM TAB */}
          {activeTab === "team" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Core Team
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Meet the people leading the club
                </p>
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

                      {person.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-3 break-all">
                          <MdMailOutline className="w-4 h-4 shrink-0" />
                          <a
                            href={`mailto:${person.email}`}
                            className="hover:text-indigo-600"
                          >
                            {person.email}
                          </a>
                        </div>
                      )}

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
                </div>
              )}
            </div>
          )}

          {/* MEMBERS TAB */}
          {activeTab === "members" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Club Members
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {club.members?.length || 0} members
                </p>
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
                    This club hasn't organized any events yet.
                  </p>
                </div>

              ) : (

                /* Events Grid */
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...events]
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt) - new Date(a.createdAt)
                    )
                    .map((event) => {
                      const isUpcoming =
                        new Date(event.date) >= new Date();

                      return (
                        <Link
                          key={event._id}
                          to={`/events/${event._id}`}
                          className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                        >
                          {/* Event Image */}
                          <div className="relative h-48 overflow-hidden bg-gray-100">
                            {event.heroimage ? (
                              <img
                                src={event.heroimage}
                                alt={event.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-indigo-100 to-purple-100">
                                <Calendar className="w-12 h-12 text-indigo-400" />
                              </div>
                            )}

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
                                {new Date(event.date).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  }
                                )}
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
            <div className="space-y-5">

              {/* Posts Header */}
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Club Posts
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Latest updates from {club.clubName}
                </p>
              </div>

              <div className="space-y-5">
                {postsLoading ? (
                  <div className="py-16 flex justify-center">
                    <Loading />
                  </div>
                ) : posts.length === 0 ? (
                  <div className="bg-white rounded-xl border border-amber-50 p-8 text-center text-gray-500">
                    No posts yet
                  </div>
                ) : (
                  posts.map((post) => {
                    const words = post.caption?.trim().split(/\s+/) || [];
                    const isLongCaption = words.length > 40;
                    const isExpanded = !!expandedPosts[post._id];

                    const captionPreview = isExpanded
                      ? post.caption
                      : words.slice(0, 40).join(" ");

                    return (
                      <div
                        key={post._id}
                        className="bg-white rounded-xl shadow-sm border-amber-50 p-2 sm:p-4 md:p-5"
                      >
                        {/* Post Header */}
                        <div className="flex justify-between items-start">
                          <div className="flex gap-3 min-w-0">
                            {club.logo ? (
                              <img
                                src={club.logo}
                                alt={club.clubName}
                                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                                {club.clubName?.charAt(0)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
                                {club.clubName}
                              </h3>
                              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                {new Date(post.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Caption */}
                        {post.caption && (
                          <div className="mt-3 sm:mt-4">
                            <p className="whitespace-pre-wrap break-words text-sm sm:text-base text-gray-700 leading-relaxed">
                              {captionPreview}
                              {!isExpanded && isLongCaption && "..."}
                            </p>

                            {isLongCaption && (
                              <button
                                type="button"
                                onClick={() => toggleCaption(post._id)}
                                className="mt-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition"
                              >
                                {isExpanded ? "Read less" : "Read more"}
                              </button>
                            )}
                          </div>
                        )}

                        {/* Post Images */}
                        {post.images?.length > 0 && (
                          <PostImagegrid images={post.images} />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ClubProfileStudent;
