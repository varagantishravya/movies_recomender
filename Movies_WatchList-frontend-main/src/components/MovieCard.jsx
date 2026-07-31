import React, { useState } from "react";

const FALLBACK_SVG = `data:image/svg+xml;utf8,
<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
<rect width='100%' height='100%' fill='%23111a23'/>
<text x='50%' y='50%' fill='%23fff' font-size='20' font-family='Arial' text-anchor='middle' dy='.3em'>No Image</text>
</svg>`;

export default function MovieCard({
  movie,
  onAddToWatchlist,
  isAdmin = false,
  onDelete,
  children,
}) {
  const [src, setSrc] = useState(movie.image || FALLBACK_SVG);
  const [deleting, setDeleting] = useState(false);

  function handleImageError() {
    setSrc(FALLBACK_SVG);
  }

  const ratings = (movie.reviews || [])
    .map((review) =>
      typeof review.rating === "number" ? review.rating : null
    )
    .filter((rating) => rating !== null);

  const avgRating =
    ratings.length > 0
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
      : null;

  async function handleDeleteClick() {
    if (!onDelete || deleting) return;

    const confirmed = window.confirm(
      `Delete "${movie.title}" permanently?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await onDelete(movie._id);
    } catch (err) {
      console.error("Delete movie failed:", err);

      alert("Failed to delete movie.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow flex flex-col">

      <div className="w-full h-56 overflow-hidden">
        <img
          src={src}
          alt={movie.title || "Movie poster"}
          onError={handleImageError}
          className="w-full h-56 object-cover"
          loading="lazy"
          draggable={false}
        />
      </div>

      <div className="p-4 flex-1 flex flex-col">

        <h3 className="text-lg font-semibold text-white">
          {movie.title}
        </h3>

        {movie.year && (
          <p className="text-xs text-gray-400 mt-1">
            ({movie.year})
          </p>
        )}

        {avgRating !== null && (
          <div
            className="text-yellow-400 text-sm mt-1"
            title={`Average rating: ${avgRating.toFixed(1)}`}
          >
            ⭐ {avgRating.toFixed(1)} / 5
          </div>
        )}

        <p className="text-gray-300 text-sm mt-3 line-clamp-3">
          {movie.description || "No description available."}
        </p>

        {children && <div className="mt-4">{children}</div>}
      </div>

      {(onAddToWatchlist || (isAdmin && onDelete)) && (
        <div className="px-4 pb-4">

          <div className="flex gap-2">

            {onAddToWatchlist && (
              <button
                onClick={() => onAddToWatchlist(movie._id)}
                className="flex-1 bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-white text-sm"
              >
                + Watch
              </button>
            )}

            {isAdmin && onDelete && (
              <button
                disabled={deleting}
                onClick={handleDeleteClick}
                className={`px-3 py-2 rounded-md text-sm ${
                  deleting
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-gray-700 hover:bg-gray-600 text-red-300"
                }`}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            )}

          </div>

        </div>
      )}

    </div>
  );
}