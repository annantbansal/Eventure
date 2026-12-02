
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Loading from "../components/Loading";

const DiscoverClubs = () => {
  const [search, setSearch] = useState("");
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClubs = async () => {
    try {
      setLoading(true);

      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/public/clubs`
      );

      if (data.success) {
        setClubs(data.clubs || []);
      } else {
        toast.error("Failed to load clubs");
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to fetch clubs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const filteredClubs = clubs.filter((club) =>
    club.clubName?.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-6 bg-slate-50 overflow-y-auto scrollbar-hide">

        <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
          Discover Clubs
        </h2>

        {/* Search */}
        <div className="bg-white rounded-xl shadow p-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

            <input
              type="text"
              placeholder="Search clubs by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full p-3 pl-11 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loading />
          </div>
        ) : (
          <>
            {/* Clubs Grid */}
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

              {filteredClubs.map((club) => (
                <Link
                  key={club._id}
                  to={`/student/clubs/${club._id}`}
                  className="bg-white rounded-xl shadow hover:shadow-lg transition p-5 text-center group"
                >
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-3 bg-gray-100">
                    {club.logo ? (
                      <img
                        src={club.logo}
                        alt={club.clubName}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-indigo-100 flex items-center justify-center text-3xl font-bold text-indigo-600">
                        {club.clubName?.[0]?.toUpperCase() || "C"}
                      </div>
                    )}
                  </div>

                  <h3 className="font-semibold text-gray-800 group-hover:text-indigo-600 transition">
                    {club.clubName}
                  </h3>

                  {club.category && (
                    <p className="text-sm text-indigo-500 mt-1">
                      {club.category}
                    </p>
                  )}

                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                    {club.description || "Explore this club"}
                  </p>
                </Link>
              ))}

            </div>

            {!filteredClubs.length && (
              <p className="text-center text-gray-500 mt-8">
                {search
                  ? "No clubs found matching your search."
                  : "No clubs available yet."}
              </p>
            )}
          </>
        )}

      </div>
    </div>
  );
};

export default DiscoverClubs;
