import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import MovieFilter from "../components/MovieFilter";
import FavoriteListManager from "../components/FavoriteListManager";
import { SMALL_IMG_BASE_URL } from "../utils/constants";
import { Star, Heart, Filter } from "lucide-react";
import toast from "react-hot-toast";

const FilteredMoviesPage = () => {
	const [movies, setMovies] = useState([]);
	const [loading, setLoading] = useState(false);
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [filters, setFilters] = useState({
		genre: "all",
		minRating: 0,
		maxRating: 5
	});
	const [showFilter, setShowFilter] = useState(false);
	const [showFavorites, setShowFavorites] = useState(false);
	const [movieToAdd, setMovieToAdd] = useState(null);

	useEffect(() => {
		fetchMovies();
	}, [filters, currentPage]);

	const fetchMovies = async () => {
		setLoading(true);
		try {
			const params = new URLSearchParams({
				page: currentPage.toString(),
				...filters
			});

			const response = await axios.get(`/api/v1/movie/filter?${params}`);
			if (response.data.success) {
				setMovies(response.data.content);
				setTotalPages(response.data.totalPages || 1);
			}
		} catch (error) {
			console.error("Error fetching movies:", error);
			toast.error("Failed to load movies");
		} finally {
			setLoading(false);
		}
	};

	const handleFilterChange = (newFilters) => {
		setFilters(newFilters);
		setCurrentPage(1); // Reset to first page when filters change
	};

	const handleAddToFavorites = (movie) => {
		setMovieToAdd(movie);
		setShowFavorites(true);
	};

	const handlePageChange = (page) => {
		setCurrentPage(page);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const getFilterSummary = () => {
		const parts = [];
		if (filters.genre !== "all") {
			parts.push(`Genre: ${filters.genre}`);
		}
		if (filters.minRating > 0 || filters.maxRating < 5) {
			parts.push(`Rating: ${filters.minRating}-${filters.maxRating} stars`);
		}
		return parts.length > 0 ? parts.join(", ") : "All Movies";
	};

	return (
		<div className="bg-black min-h-screen text-white">
			<Navbar />
			
			<div className="container mx-auto px-4 py-8 mt-16">
				
				<div className="flex justify-between items-center mb-8">
					<div>
						<h1 className="text-3xl font-bold mb-2">Discover Movies</h1>
						<p className="text-gray-400">
							Showing results for: {getFilterSummary()}
						</p>
						{movies.length > 0 && (
							<p className="text-sm text-gray-500 mt-1">
								{movies.length} movies found
							</p>
						)}
					</div>
				</div>

				
				{loading && (
					<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
						{[...Array(12)].map((_, i) => (
							<div key={i} className="animate-pulse">
								<div className="bg-gray-700 aspect-[2/3] rounded-md"></div>
								<div className="h-4 bg-gray-700 rounded mt-2"></div>
							</div>
						))}
					</div>
				)}

				
				{!loading && movies.length > 0 && (
					<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-8">
						{movies.map((movie) => (
							<div key={movie.id} className="group relative">
								<Link to={`/watch/${movie.id}`}>
									<img
										src={SMALL_IMG_BASE_URL + movie.poster_path}
										alt={movie.title}
										className="w-full h-auto rounded-md hover:scale-105 transition-transform duration-300"
									/>
								</Link>
								
								
								<div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-75 
									transition-all duration-300 rounded-md flex flex-col justify-end p-3 opacity-0 
									group-hover:opacity-100">
									<h3 className="text-white font-semibold text-sm mb-2 line-clamp-2">
										{movie.title}
									</h3>
									
									
									{movie.averageRating && (
										<div className="flex items-center gap-1 mb-2">
											<Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
											<span className="text-yellow-400 text-sm">{movie.averageRating}</span>
											<span className="text-gray-400 text-xs">
												({movie.reviewCount} reviews)
											</span>
										</div>
									)}
									
									
									<button
										onClick={(e) => {
											e.preventDefault();
											handleAddToFavorites(movie);
										}}
										className="flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 
											text-white py-2 px-3 rounded-md transition-colors text-sm"
									>
										<Heart size={14} />
										Add to List
									</button>
								</div>
							</div>
						))}
					</div>
				)}

				
				{!loading && movies.length === 0 && (
					<div className="text-center py-16">
						<Filter className="w-16 h-16 text-gray-600 mx-auto mb-4" />
						<h2 className="text-2xl font-semibold text-gray-400 mb-2">No movies found</h2>
						<p className="text-gray-500">
							Try adjusting your filters to see more results.
						</p>
					</div>
				)}

				
				{!loading && movies.length > 0 && totalPages > 1 && (
					<div className="flex justify-center items-center gap-2 mt-8">
						<button
							onClick={() => handlePageChange(currentPage - 1)}
							disabled={currentPage === 1}
							className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 
								disabled:cursor-not-allowed text-white rounded-md transition-colors"
						>
							Previous
						</button>
						
						<div className="flex gap-1">
							{[...Array(Math.min(5, totalPages))].map((_, i) => {
								const page = i + 1;
								return (
									<button
										key={page}
										onClick={() => handlePageChange(page)}
										className={`px-3 py-2 rounded-md transition-colors ${
											currentPage === page
												? "bg-red-600 text-white"
												: "bg-gray-700 hover:bg-gray-600 text-white"
										}`}
									>
										{page}
									</button>
								);
							})}
						</div>
						
						<button
							onClick={() => handlePageChange(currentPage + 1)}
							disabled={currentPage === totalPages}
							className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 
								disabled:cursor-not-allowed text-white rounded-md transition-colors"
						>
							Next
						</button>
					</div>
				)}
			</div>

			
			<MovieFilter
				onFilterChange={handleFilterChange}
				isVisible={showFilter}
				onToggle={() => setShowFilter(!showFilter)}
			/>

			
			<FavoriteListManager
				isVisible={showFavorites}
				onToggle={() => {
					setShowFavorites(!showFavorites);
					setMovieToAdd(null);
				}}
				movieToAdd={movieToAdd}
			/>
		</div>
	);
};

export default FilteredMoviesPage;

