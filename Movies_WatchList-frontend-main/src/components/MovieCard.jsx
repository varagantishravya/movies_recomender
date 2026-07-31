import React, { useState } from 'react';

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

  const handleError = () => setSrc(FALLBACK_SVG);

  // Compute average rating
  const ratings = (movie.reviews || [])
    .map(r => (typeof r.rating === 'number' ? r.rating : null))
    .filter(r => r !== null);
  const avgRating = ratings.length
    ? ratings.reduce((a, b) => a + b, 0) / ratings.length
    : null;

  async function handleDeleteClick() {
    if (!onDelete) return;

    try {
      setDeleting(true);
      await onDelete(movie._id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow flex flex-col">
     
      <div className="w-full h-56 overflow-hidden">
        <img
          src={src}
          alt={movie.title || 'Movie poster'}
          onError={handleError}
          className="h-56 w-full object-cover"
          draggable="false"
        />
      </div>

     
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-lg font-semibold text-white leading-tight">{movie.title}</h3>
        {movie.year && (
            <div className="text-xs text-gray-400 mt-1">({movie.year})</div>
        )}
        {avgRating !== null && (
          <div
            className="text-sm text-yellow-400 mt-1"
            title={`Average rating: ${avgRating.toFixed(1)}`}
          >
             {avgRating.toFixed(1)} / 5
          </div>
        )}

        {movie.description && (
          <p className="text-gray-300 text-sm mt-3 line-clamp-3">
            {movie.description}
          </p>
        )}

        {children && <div className="mt-4">{children}</div>}
      </div>

      
      {(onAddToWatchlist || (isAdmin && onDelete)) && (
        <div className="px-4 pb-4">
          <div className="flex gap-2">
            {onAddToWatchlist && (
              <button
                onClick={() => onAddToWatchlist(movie._id)}
                className="flex-1 px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition"
              >
                + Watch
              </button>
            )}
            {isAdmin && onDelete && (
              <button
                onClick={handleDeleteClick}
                disabled={deleting}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  deleting
                    ? 'bg-gray-500 cursor-wait text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-red-300 hover:text-red-200'
                }`}
                title="Delete movie"
              >
                {deleting ? '...' : 'Delete'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}