import React, { useEffect, useState } from "react";
import api from "../api.js";
import { useNavigate } from "react-router-dom";

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }
        const res = await api.get("/api/watchlist");
        setWatchlist(res.data || []);
      } catch (error) {
        console.error("Error fetching watchlist:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, [navigate]);

  const handleRemove = async (movieId) => {
    try {
      await api.post(`/api/watchlist/remove`, { movieId });
      setWatchlist((prev) => prev.filter((movie) => movie._id !== movieId));
    } catch (error) {
      console.error("Error removing movie from watchlist:", error);
    }
  };

  const goToMovies = () => {
    navigate(`/movies`);
  };

  if (loading) {
    return <p className="text-center text-lg mt-10">Loading your watchlist...</p>;
  }

  if (watchlist.length === 0) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-semibold mb-3">No movies in your watchlist</h2>
        <p className="text-gray-500">Add some movies to see them here.</p>
        <button onClick={goToMovies} className="mt-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 text-white">
          Browse movies
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto mt-10 p-4 text-white">
      <h1 className="text-3xl font-bold mb-6 text-center">My Watchlist</h1>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {watchlist.map((movie) => (
          <div
            key={movie._id}
            className="bg-gray-800 shadow-lg rounded-2xl overflow-hidden hover:shadow-2xl transition duration-300"
          >
            <img
              src={movie.image || "/no-poster.png"}
              alt={movie.title}
              className="w-full h-60 object-cover cursor-pointer"
              onError={(e) => {
                e.currentTarget.src = "/no-poster.png";
              }}
              onClick={goToMovies}
            />

            <div className="p-3">
              <h3 className="font-semibold text-lg mb-2 truncate">{movie.title}</h3>
              <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                {movie.description || "No description available."}
              </p>

              <div className="flex justify-between items-center">
                <button
                  onClick={goToMovies}
                  className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  View
                </button>

                <button
                  onClick={() => handleRemove(movie._id)}
                  className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Watchlist;