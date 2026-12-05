import React,{useEffect,useMemo,useState} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CalendarDays,
  MapPin,
  Clock,
  Star,
  Ticket,
  CheckCircle2,
  MessageSquare,
  Search,
  X,
  Send,
  ArrowUpRight,
  Mail,
  Ban,
  Download
} from 'lucide-react';
import Loading from "../components/Loading";
const StudentDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [ticketLoading, setTicketLoading] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const backendURL = import.meta.env.VITE_BACKEND_URL;

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token');

      const res = await axios.get(
        `${backendURL}/api/event/my-events`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (res.data.success) {
        setEvents(res.data.events || []);
      } else {
        toast.error(res.data.message || 'Unable to fetch your events');
      }
    } catch (error) {
      console.error('My Events Error:', error);
      toast.error(
        error.response?.data?.message || 'Failed to load your bookings'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  // Dashboard statistics
  const totalBookings = events.length;

  const upcomingCount = events.filter(
    event => event.status === 'Upcoming'
  ).length;

  const attendedCount = events.filter(
    event => event.hasAttended
  ).length;

  // Search and filter
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesFilter =
        activeFilter === 'all' || event.status === activeFilter;

      const matchesSearch =
        event.title?.toLowerCase().includes(search.toLowerCase()) ||
        event.createdby?.clubName?.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [events, activeFilter, search]);

  const openReviewForm = (event) => {
    setSelectedEvent(event);
    setRating(5);
    setComment('');
  };

  const closeReviewForm = () => {
    if (submitting) return;

    setSelectedEvent(null);
    setRating(5);
    setComment('');
  };

  const submitReview = async (e) => {
    e.preventDefault();

    if (!selectedEvent) return;

    if (comment.trim().length < 5) {
      toast.error('Please write at least 5 characters');
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem('token');

      const res = await axios.post(
        `${backendURL}/api/review/${selectedEvent._id}`,
        {
          rating,
          comment: comment.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (res.data.success) {
        toast.success('Review submitted successfully!');

        // Update local dashboard without another API call
        setEvents(prev =>
          prev.map(event =>
            event._id === selectedEvent._id
              ? {
                  ...event,
                  hasReviewed: true,
                  canReview: false,
                  myReview: res.data.review
                }
              : event
          )
        );

        setSelectedEvent(null);
        setRating(5);
        setComment('');
      }
    } catch (error) {
      console.error('Review Submission Error:', error);

      toast.error(
        error.response?.data?.message || 'Unable to submit review'
      );
    } finally {
      setSubmitting(false);
    }
  };
  //resend ticket
  const resendTicket = async (event) => {
    try {
        setTicketLoading(event._id);

        const token = localStorage.getItem('token');

        const res = await axios.post(
            `${backendURL}/api/event/${event._id}/resend-ticket`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (res.data.success) {
            toast.success(res.data.message || 'Ticket sent successfully!');
        }

    } catch (error) {
        console.error('Resend Ticket Error:', error);

        toast.error(
            error.response?.data?.message || 'Unable to resend ticket'
        );

    } finally {
        setTicketLoading(null);
    }
};


const downloadTicket = async (event) => {
    try {
        setDownloadLoading(event._id);

        const token = localStorage.getItem('token');

        const res = await axios.get(
            `${backendURL}/api/event/${event._id}/my-ticket`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: 'blob'
            }
        );

        const blob = new Blob([res.data], {
            type: 'application/pdf'
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;

        const safeTitle = event.title
            .replace(/[^a-z0-9]/gi, '-')
            .toLowerCase();

        link.download = `${safeTitle}-eventure-ticket.pdf`;

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);

        window.URL.revokeObjectURL(url);

        toast.success('Your Eventure ticket is ready!');

    } catch (error) {
        console.error('Download Ticket Error:', error);

        toast.error('Unable to download event ticket');

    } finally {
        setDownloadLoading(null);
    }
};

//cancel booking
const cancelBooking = async (event) => {

    const confirmed = window.confirm(
        `Are you sure you want to cancel your booking for "${event.title}"? Your seat will be released and your QR ticket will no longer be valid.`
    );

    if (!confirmed) return;

    try {
        setCancelLoading(event._id);

        const token = localStorage.getItem('token');

        const res = await axios.delete(
            `${backendURL}/api/event/${event._id}/cancel`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (res.data.success) {

            toast.success(res.data.message || 'Booking cancelled successfully!');

            // Remove cancelled event from dashboard
            setEvents(prev =>
                prev.filter(item => item._id !== event._id)
            );
        }

    } catch (error) {
        console.error('Cancel Booking Error:', error);

        toast.error(
            error.response?.data?.message || 'Unable to cancel booking'
        );

    } finally {
        setCancelLoading(null);
    }
};

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-50 text-blue-700 border-blue-100';

      case 'ongoing':
        return 'bg-amber-50 text-amber-700 border-amber-100';

      case 'completed':
        return 'bg-green-50 text-green-700 border-green-100';

      default:
        return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const filters = [
    { label: 'All Events', value: 'all' },
    { label: 'Upcoming', value: 'Upcoming' },
    { label: 'Ongoing', value: 'Ongoing' },
    { label: 'Completed', value: 'Completed' }
  ];

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">

      {/* Scrollable dashboard content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">

          <div>
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-purple-600 bg-clip-text text-transparent">
              My Bookings
            </h2>

            <p className="text-gray-500 mt-2 text-sm sm:text-base">
              Manage your registered events, attendance and reviews.
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow hover:shadow-lg hover:opacity-90 transition"
          >
            <Search size={18} />
            Discover Events
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Bookings
                </p>
                <h3 className="text-3xl font-bold text-indigo-600 mt-2">
                  {totalBookings}
                </h3>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                <Ticket size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Upcoming Events
                </p>
                <h3 className="text-3xl font-bold text-purple-600 mt-2">
                  {upcomingCount}
                </h3>
              </div>

              <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                <CalendarDays size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Events Attended
                </p>
                <h3 className="text-3xl font-bold text-green-600 mt-2">
                  {attendedCount}
                </h3>
              </div>

              <div className="p-3 rounded-xl bg-green-50 text-green-600">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

        </div>

        {/* Events section */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-4 sm:p-6">

          {/* Section heading */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

            <div>
              <h3 className="text-xl font-semibold text-gray-800">
                Your Events
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                All events you have registered for.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full lg:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events or clubs..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 text-sm"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-5">
            {filters.map(filter => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeFilter === filter.value
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-gray-50 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Empty state */}
          {filteredEvents.length === 0 ? (
            <div className="py-16 flex flex-col items-center text-center">

              <div className="p-5 bg-indigo-50 rounded-full mb-4">
                <CalendarDays size={36} className="text-indigo-500" />
              </div>

              <h4 className="text-lg font-semibold text-gray-700">
                {events.length === 0
                  ? 'No bookings yet'
                  : 'No events found'}
              </h4>

              <p className="text-gray-500 text-sm mt-2 max-w-sm">
                {events.length === 0
                  ? 'Explore upcoming college events and register for the ones you like.'
                  : 'Try changing the selected filter or search term.'}
              </p>

              {events.length === 0 && (
                <button
                  onClick={() => navigate('/discover')}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:shadow-lg transition"
                >
                  Explore Events
                </button>
              )}
            </div>
          ) : (

            /* Event cards */
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

              {filteredEvents.map(event => (

                <div
                  key={event._id}
                  className="group border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 bg-white"
                >

                  <div className="flex flex-col sm:flex-row">

                    {/* Event image */}
                    <div
                      onClick={() => navigate(`/events/${event._id}`)}
                      className="sm:w-40 lg:w-44 h-48 sm:h-auto shrink-0 overflow-hidden bg-gray-100 cursor-pointer"
                    >
                      <img
                        src={event.heroimage}
                        alt={event.title}
                        className="w-full h-full min-h-40 object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>

                    {/* Event information */}
                    <div className="flex-1 p-4 min-w-0">

                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">
                          <h4
                            onClick={() => navigate(`/events/${event._id}`)}
                            className="text-lg font-bold text-gray-800 hover:text-indigo-600 cursor-pointer line-clamp-2"
                          >
                            {event.title}
                          </h4>

                          <p className="text-sm text-gray-500 mt-1">
                            {event.createdby?.clubName || 'Eventure Club'}
                          </p>
                        </div>

                        <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${getStatusStyle(event.status)}`}>
                          {event.status}
                        </span>

                      </div>

                      <div className="mt-4 space-y-2">

                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays size={16} className="text-indigo-500 shrink-0" />
                          {formatDate(event.date)}
                        </p>

                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin size={16} className="text-indigo-500 shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </p>

                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock size={16} className="text-indigo-500 shrink-0" />
                          {event.duration} {event.duration === 1 ? 'hour' : 'hours'}
                        </p>

                      </div>

                      {/* Attendance and review status */}
                      <div className="flex flex-wrap items-center gap-2 mt-4">

                        {event.hasAttended ? (
                          <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1.5 rounded-lg">
                            <CheckCircle2 size={14} />
                            Attended
                          </span>
                        ) : event.status === 'completed' ? (
                          <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1.5 rounded-lg">
                            Not attended
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg">
                            <Ticket size={14} />
                            Registered
                          </span>
                        )}

                        {event.hasReviewed && (
                          <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                            <Star size={13} fill="currentColor" />
                            Reviewed · {event.myReview?.rating || '-'} / 5
                          </span>
                        )}

                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-100">

                        <button
                          onClick={() => navigate(`/events/${event._id}`)}
                          className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition"
                        >
                          View Event
                          <ArrowUpRight size={15} />
                        </button>

                        {/* Download QR Ticket */}
                        {!event.hasAttended&&(['upcoming', 'ongoing'].includes(event.status?.toLowerCase()) && (
                            <button
                                onClick={() => downloadTicket(event)}
                                disabled={downloadLoading === event._id}
                                className="flex items-center gap-1.5 text-sm font-medium text-green-600 hover:text-green-800 transition disabled:opacity-50"
                            >
                                <Download size={15} />
                                {downloadLoading === event._id
                                    ? 'Generating Ticket...'
                                    : 'Download Ticket'}
                            </button>
                        ))}

                        {/* Resend QR Ticket */}
                        {['upcoming', 'ongoing'].includes(event.status?.toLowerCase()) && (
                            <button
                                onClick={() => resendTicket(event)}
                                disabled={ticketLoading === event._id}
                                className="flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:text-purple-800 transition disabled:opacity-50"
                            >
                                <Mail size={15} />
                                {ticketLoading === event._id ? 'Sending...' : 'Resend Ticket'}
                            </button>
                        )}

                        {/* Cancel Booking */}
                        {event.status?.toLowerCase() === 'upcoming' && (
                            <button
                                onClick={() => cancelBooking(event)}
                                disabled={cancelLoading === event._id}
                                className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-100 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition disabled:opacity-50"
                            >
                                <Ban size={15} />
                                {cancelLoading === event._id ? 'Cancelling...' : 'Cancel Booking'}
                            </button>
                        )}
                        {event.canReview && (
                          <button
                            onClick={() => openReviewForm(event)}
                            className="ml-auto flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium hover:shadow-md transition"
                          >
                            <MessageSquare size={15} />
                            Review Event
                          </button>
                        )}

                        {event.hasReviewed && (
                          <span className="ml-auto text-xs text-green-600 font-medium">
                            Review submitted
                          </span>
                        )}

                      </div>

                    </div>
                  </div>

                </div>

              ))}

            </div>
          )}

        </div>

      </div>

      {/* Review modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">

            {/* Modal header */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5 flex items-center justify-between text-white">

              <div>
                <h3 className="text-xl font-bold">
                  Review Event
                </h3>

                <p className="text-indigo-100 text-sm mt-1 line-clamp-1">
                  {selectedEvent.title}
                </p>
              </div>

              <button
                onClick={closeReviewForm}
                disabled={submitting}
                className="p-2 rounded-full hover:bg-white/20 transition disabled:opacity-50"
              >
                <X size={20} />
              </button>

            </div>

            {/* Review form */}
            <form onSubmit={submitReview} className="p-6">

              <label className="block text-sm font-semibold text-gray-700 mb-3">
                How was your experience?
              </label>

              {/* Star rating */}
              <div className="flex items-center gap-2 mb-2">

                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={
                        star <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-gray-300'
                      }
                    />
                  </button>
                ))}

                <span className="ml-2 text-sm font-semibold text-gray-600">
                  {rating}/5
                </span>

              </div>

              <div className="flex justify-between text-xs text-gray-400 mb-5">
                <span>Poor</span>
                <span>Excellent</span>
              </div>

              {/* Comment */}
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Share your experience
              </label>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Tell us what you liked about the event..."
                className="w-full resize-none border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition"
                required
                minLength={5}
              />

              <p className="text-xs text-gray-400 text-right mt-1">
                {comment.length}/1000 characters
              </p>

              {/* Buttons */}
              <div className="flex gap-3 mt-5">

                <button
                  type="button"
                  onClick={closeReviewForm}
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || comment.trim().length < 5}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default StudentDashboard;