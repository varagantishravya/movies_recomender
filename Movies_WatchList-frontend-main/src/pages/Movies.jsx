import React, { useEffect, useState, useContext } from "react";
import api from "../api.js";
import { AuthContext } from "../App.jsx";
import MovieCard from "../components/MovieCard.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Movies() {
  const { user } = useContext(AuthContext);
  const [movies, setMovies] = useState([]);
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

  async function load() {
    setErr("");
    try {
      const { data } = await api.get("/api/movies");
      setMovies(data || []);
    } catch (e) {
      setErr("Failed to load movies");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addMovie(e) {
    e.preventDefault();
    setErr("");
    setSuccess("");
    try {
      await api.post("/api/movies", newMovie);
      setNewMovie({ title: "", image: "", description: "" });
      setSuccess("Movie added");
      load();
      setTimeout(() => setSuccess(""), 1200);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add movie");
    }
  }

  async function addReview(movieId) {
    const text = reviewText[movieId];
    const rating = Number(reviewRating[movieId] ?? 5);
    if (!text) return;
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }
    setErr("");
    try {
      await api.post("/api/reviews", { movieId, text, rating });
      setReviewText(prev => ({ ...prev, [movieId]: "" }));
      setReviewRating(prev => ({ ...prev, [movieId]: 5 }));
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
      await api.post("/api/watchlist/add", { movieId });
      setSuccess("Added to watchlist");
      setTimeout(() => setSuccess(""), 1000);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add to watchlist");
    }
  }

  async function deleteMovie(movieId) {
    setErr("");
    setSuccess("");
    try {
      await api.delete(`/api/movies/${movieId}`);
      setMovies(prev => prev.filter(m => m._id !== movieId)); // Optimistic remove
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
          <h1 className="text-3xl font-bold">Browse Movies</h1>
          <p className="text-gray-400">
            Discover, review, and curate your watchlist.
          </p>
        </div>

        {err && <div className="mb-4 p-3 rounded-lg bg-red-700">{err}</div>}
        {success && <div className="mb-4 p-3 rounded-lg bg-green-600">{success}</div>}

        {isAdmin && (
          <div className="mb-6 p-4 bg-gray-800 rounded-xl">
            <h2 className="font-semibold mb-3">Add a movie (admin)</h2>
            <form onSubmit={addMovie} className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                className="p-2 rounded bg-gray-700"
                placeholder="Title"
                value={newMovie.title}
                onChange={(e) =>
                  setNewMovie({ ...newMovie, title: e.target.value })
                }
                required
              />
              <input
                className="p-2 rounded bg-gray-700"
                placeholder="Image URL"
                value={newMovie.image}
                onChange={(e) =>
                  setNewMovie({ ...newMovie, image: e.target.value })
                }
              />
              <input
                className="p-2 rounded bg-gray-700 md:col-span-3"
                placeholder="Description"
                value={newMovie.description}
                onChange={(e) =>
                  setNewMovie({ ...newMovie, description: e.target.value })
                }
              />
              <button className="md:col-span-3 py-2 bg-red-600 rounded mt-1 hover:bg-red-700">
                Add Movie
              </button>
            </form>
          </div>
        )}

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
              <div>
                <div className="font-semibold mb-2">Reviews</div>
                {m.reviews?.length ? (
                  <div className="space-y-2 mb-3">
                    {m.reviews.map((r, idx) => (
                      <div key={r._id || idx} className="p-2 rounded bg-gray-700">
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-400">@{r.username}</div>
                          {typeof r.rating === "number" && (
                            <div className="text-xs text-yellow-400">
                               {r.rating}/5
                            </div>
                          )}
                        </div>
                        <div className="text-sm mt-1">{r.text}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400 text-sm mb-3">
                    No reviews yet.
                  </div>
                )}

                {user && (
                  <div className="flex gap-2">
                    <input
                      className="flex-1 p-2 rounded bg-gray-700 text-sm"
                      placeholder="Write a review..."
                      value={reviewText[m._id] || ""}
                      onChange={(e) =>
                        setReviewText((prev) => ({
                          ...prev,
                          [m._id]: e.target.value,
                        }))
                      }
                    />
                    <select
                      className="p-2 rounded bg-gray-700 text-sm"
                      value={reviewRating[m._id] ?? 5}
                      onChange={(e) =>
                        setReviewRating((prev) => ({
                          ...prev,
                          [m._id]: Number(e.target.value),
                        }))
                      }
                      title="Rating"
                    >
                      {[5,4,3,2,1].map(n => (
                        <option key={n} value={n}>{n}★</option>
                      ))}
                    </select>
                    <button
                      onClick={() => addReview(m._id)}
                      className="py-2 px-3 rounded bg-red-600 hover:bg-red-700"
                    >
                      Post
                    </button>
                  </div>
                )}
              </div>
            </MovieCard>
          ))}
        </div>
      </div>
    </div>
  );
}