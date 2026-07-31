import React, { useEffect, useState } from "react";
import api from "../api.js";
import { useNavigate } from "react-router-dom";

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchWatchlist();
  }, []);

  async function fetchWatchlist() {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const res = await api.get("/api/watchlist");

      if (!Array.isArray(res.data)) {
        throw new Error("Invalid server response");
      }

      setWatchlist(res.data);
    } catch (err) {
      console.error("Watchlist Error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load watchlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(movieId) {
    if (!movieId) return;

    setError("");
    setSuccess("");

    try {
      await api.post("/api/watchlist/remove", { movieId });

      setWatchlist((prev) =>
        prev.filter((movie) => movie._id !== movieId)
      );

      setSuccess("Movie removed successfully.");

      setTimeout(() => setSuccess(""), 1500);
    } catch (err) {
      console.error("Remove Error:", err);

      setError(
        err?.response?.data?.message ||
          "Failed to remove movie."
      );
    }
  }

  function goToMovies() {
    navigate("/movies");
  }

  if (loading) {
    return (
      <div className="text-center mt-10 text-lg text-white">
        Loading your watchlist...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto mt-10 p-4 text-white">

      <h1 className="text-3xl font-bold mb-6 text-center">
        My Watchlist
      </h1>

      {error && (
        <div className="mb-4 bg-red-700 p-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-700 p-3 rounded">
          {success}
        </div>
      )}

      {watchlist.length === 0 ? (
        <div className="text-center mt-16">
          <h2 className="text-2xl font-semibold">
            No movies in your watchlist
          </h2>

          <p className="text-gray-400 mt-2">
            Add some movies to see them here.
          </p>

          <button
            onClick={goToMovies}
            className="mt-5 px-5 py-2 bg-blue-600 rounded hover:bg-blue-700"
          >
            Browse Movies
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

          {watchlist.map((movie) => (
            <div
              key={movie._id}
              className="bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition"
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

                <h3 className="font-semibold text-lg truncate">
                  {movie.title}
                </h3>

                <p className="text-sm text-gray-300 mt-2 line-clamp-2">
                  {movie.description || "No description available."}
                </p>

                <div className="flex justify-between mt-4">

                  <button
                    onClick={goToMovies}
                    className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-700"
                  >
                    View
                  </button>

                  <button
                    onClick={() => handleRemove(movie._id)}
                    className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
                  >
                    Remove
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>
      )}
    </div>
  );
};

export default Watchlist;