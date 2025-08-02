import { useState } from "react";
import { Filter, X } from "lucide-react";

const MovieFilter = ({ onFilterChange, isVisible, onToggle }) => {
	const [selectedGenre, setSelectedGenre] = useState("all");
	const [minRating, setMinRating] = useState(0);
	const [maxRating, setMaxRating] = useState(5);

	const genres = [
		{ value: "all", label: "All Genres" },
		{ value: "action", label: "Action" },
		{ value: "adventure", label: "Adventure" },
		{ value: "animation", label: "Animation" },
		{ value: "comedy", label: "Comedy" },
		{ value: "crime", label: "Crime" },
		{ value: "documentary", label: "Documentary" },
		{ value: "drama", label: "Drama" },
		{ value: "family", label: "Family" },
		{ value: "fantasy", label: "Fantasy" },
		{ value: "history", label: "History" },
		{ value: "horror", label: "Horror" },
		{ value: "music", label: "Music" },
		{ value: "mystery", label: "Mystery" },
		{ value: "romance", label: "Romance" },
		{ value: "science fiction", label: "Science Fiction" },
		{ value: "thriller", label: "Thriller" },
		{ value: "war", label: "War" },
		{ value: "western", label: "Western" }
	];

	const handleApplyFilter = () => {
		onFilterChange({
			genre: selectedGenre,
			minRating,
			maxRating
		});
		onToggle();
	};

	const handleResetFilter = () => {
		setSelectedGenre("all");
		setMinRating(0);
		setMaxRating(5);
		onFilterChange({
			genre: "all",
			minRating: 0,
			maxRating: 5
		});
	};

	if (!isVisible) {
		return (
			<button
				onClick={onToggle}
				className="fixed top-20 right-4 z-40 bg-red-600 hover:bg-red-700 text-white p-3 
					rounded-full shadow-lg transition-colors"
			>
				<Filter size={20} />
			</button>
		);
	}

	return (
		<div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
			<div className="bg-gray-900 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
				<div className="flex justify-between items-center p-6 border-b border-gray-700">
					<h2 className="text-xl font-bold text-white">Filter Movies</h2>
					<button
						onClick={onToggle}
						className="text-gray-400 hover:text-white transition-colors"
					>
						<X size={24} />
					</button>
				</div>

				<div className="p-6 space-y-6">
					
					<div>
						<label className="block text-white font-medium mb-3">Genre</label>
						<select
							value={selectedGenre}
							onChange={(e) => setSelectedGenre(e.target.value)}
							className="w-full bg-gray-800 text-white border border-gray-600 rounded-md p-3 
								focus:outline-none focus:border-red-500"
						>
							{genres.map((genre) => (
								<option key={genre.value} value={genre.value}>
									{genre.label}
								</option>
							))}
						</select>
					</div>

					
					<div>
						<label className="block text-white font-medium mb-3">Rating Range</label>
						<div className="space-y-4">
							<div>
								<label className="block text-sm text-gray-300 mb-2">
									Minimum Rating: {minRating} stars
								</label>
								<input
									type="range"
									min="0"
									max="5"
									step="0.5"
									value={minRating}
									onChange={(e) => setMinRating(parseFloat(e.target.value))}
									className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer 
										slider-thumb"
								/>
							</div>
							<div>
								<label className="block text-sm text-gray-300 mb-2">
									Maximum Rating: {maxRating} stars
								</label>
								<input
									type="range"
									min="0"
									max="5"
									step="0.5"
									value={maxRating}
									onChange={(e) => setMaxRating(parseFloat(e.target.value))}
									className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer 
										slider-thumb"
								/>
							</div>
						</div>
					</div>

					
					<div className="flex gap-3 pt-4">
						<button
							onClick={handleResetFilter}
							className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 
								rounded-md transition-colors"
						>
							Reset
						</button>
						<button
							onClick={handleApplyFilter}
							className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-4 
								rounded-md transition-colors"
						>
							Apply Filter
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default MovieFilter;

