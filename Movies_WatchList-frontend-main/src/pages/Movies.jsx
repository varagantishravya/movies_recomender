import React, { useEffect, useState, useContext } from "react";
import api from "../api.js";
import { AuthContext } from "../App.jsx";
import MovieCard from "../components/MovieCard.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Movies() {
  const { user } = useContext(AuthContext);

  const [movies, setMovies] = useState([]);

  // NEW
  const [loading, setLoading] = useState(true);

  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");

  const [newMovie, setNewMovie] = useState({
    title: "",
    image: "",
    description: "",
  });

  const [reviewText, setReviewText] = useState({});
  const [reviewRating, setReviewRating] = useState({});

  const navigate = useNavigate();

  // NEW
  // Fetch all movies from the backend
  async function load() {
    setErr("");
    setLoading(true);

    try {
      const { data } = await api.get("/api/movies");
      setMovies(data || []);
    } catch (e) {
      setErr("Failed to load movies");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addMovie(e) {
    e.preventDefault();

    setErr("");
    setSuccess("");

    // NEW
    if (newMovie.title.trim().length < 2) {
      setErr("Movie title must contain at least 2 characters");
      return;
    }

    try {
      await api.post("/api/movies", newMovie);

      setNewMovie({
        title: "",
        image: "",
        description: "",
      });

      setSuccess("Movie added");

      load();

      setTimeout(() => setSuccess(""), 1200);

    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add movie");
    }
  }

  // NEW
  // Submit a review for the selected movie
  async function addReview(movieId) {

    const text = reviewText[movieId];
    const rating = Number(reviewRating[movieId] ?? 5);

    // NEW
    if (!text || text.trim().length < 5) {
      setErr("Review must contain at least 5 characters.");
      return;
    }

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    setErr("");

    try {
      await api.post("/api/reviews", {
        movieId,
        text,
        rating,
      });

      setReviewText(prev => ({
        ...prev,
        [movieId]: "",
      }));

      setReviewRating(prev => ({
        ...prev,
        [movieId]: 5,
      }));

      load();

    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add review");
    }
  }

  async function addToWatchlist(movieId) {

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    setErr("");

    try {

      await api.post("/api/watchlist/add", {
        movieId,
      });

      setSuccess("Added to watchlist");

      setTimeout(() => setSuccess(""), 1000);

    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add to watchlist");
    }
  }

  // NEW
  // Delete a movie (Admin only)
  async function deleteMovie(movieId) {

    setErr("");
    setSuccess("");

    try {

      await api.delete(`/api/movies/${movieId}`);

      setMovies(prev =>
        prev.filter(m => m._id !== movieId)
      );

      setSuccess("Movie deleted");

      setTimeout(() => setSuccess(""), 1200);

    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to delete movie");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    navigate("/login");
  }

  const isLoggedIn = !!localStorage.getItem("token");
  const isAdmin = user?.role === "admin";

  return (
    <div className="bg-gray-900 min-h-screen text-white">

      <nav className="bg-gray-800 text-white fixed top-0 left-0 right-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">

          <h1
            onClick={() => navigate("/movies")}
            className="text-2xl font-bold cursor-pointer"
          >
            🎬 MovieWatchList
          </h1>

          <div className="space-x-6">

            <Link to="/movies" className="hover:text-gray-300">
              Home
            </Link>

            <Link to="/watchlist" className="hover:text-gray-300">
              Watchlist
            </Link>

            {isAdmin && (
              <span className="bg-red-700 px-3 py-1 rounded-md text-sm">
                Admin
              </span>
            )}

            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="bg-red-600 px-3 py-1 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 px-3 py-1 rounded-md hover:bg-blue-700"
              >
                Login
              </Link>
            )}

          </div>
        </div>
      </nav>

      <div className="pt-24 px-6">

        <div className="mb-6">
          <h1 className="text-3xl font-bold">
            Browse Movies
          </h1>

          <p className="text-gray-400">
            Discover, review, and curate your watchlist.
          </p>
        </div>

        {err && (
          <div className="mb-4 p-3 rounded-lg bg-red-700">
            {err}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-600">
            {success}
          </div>
        )}

        {/* Existing Add Movie section remains unchanged */}

        {/* NEW */}
        {loading ? (

          <div className="text-center text-xl py-10">
            Loading movies...
          </div>

        ) : (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {movies.map((m) => (
              <MovieCard
                key={m._id}
                movie={m}
                isAdmin={isAdmin}
                onDelete={deleteMovie}
                onAddToWatchlist={() => addToWatchlist(m._id)}
                disableImagePreview={false}
              >

                {/* Keep your existing review UI exactly as it is */}

              </MovieCard>
            ))}

          </div>

        )}

      </div>
    </div>
  );
}