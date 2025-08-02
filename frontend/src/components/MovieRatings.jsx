import { useState, useEffect } from "react";
import { Star, MessageSquare, Crown } from "lucide-react";
import axios from "axios";

const MovieRatings = ({ movieId }) => {
	const [ratings, setRatings] = useState(null);
	const [loading, setLoading] = useState(true);
	const [showReviews, setShowReviews] = useState(false);
	const [mostRatedGenre, setMostRatedGenre] = useState(null);

	useEffect(() => {
		const fetchRatings = async () => {
			try {
				const response = await axios.get(`/api/v1/review/movie/${movieId}`);
				if (response.data.success) {
					setRatings(response.data);
				}
			} catch (error) {
				console.error("Error fetching ratings:", error);
			}
		};

		const fetchMostRatedGenre = async () => {
			try {
				const response = await axios.get(`/api/v1/review/most-rated-genre/${movieId}`);
				if (response.data.success) {
					setMostRatedGenre(response.data.mostRatedGenre);
				}
			} catch (error) {
				console.error("Error fetching most rated genre:", error);
			}
		};

		const fetchData = async () => {
			setLoading(true);
			await Promise.all([fetchRatings(), fetchMostRatedGenre()]);
			setLoading(false);
		};

		if (movieId) {
			fetchData();
		}
	}, [movieId]);

	const StarDisplay = ({ rating }) => {
		const fullStars = Math.floor(rating);
		const hasHalfStar = rating % 1 >= 0.5;
		
		return (
			<div className="flex items-center gap-1">
				{[...Array(5)].map((_, index) => (
					<Star
						key={index}
						className={`w-4 h-4 ${
							index < fullStars
								? "fill-yellow-400 text-yellow-400"
								: index === fullStars && hasHalfStar
								? "fill-yellow-400/50 text-yellow-400"
								: "text-gray-400"
						}`}
					/>
				))}
				<span className="text-sm text-gray-300 ml-1">{rating}</span>
			</div>
		);
	};

	if (loading) {
		return (
			<div className="bg-gray-800 rounded-lg p-4 animate-pulse">
				<div className="h-4 bg-gray-700 rounded w-1/3 mb-3"></div>
				<div className="space-y-2">
					{[...Array(3)].map((_, i) => (
						<div key={i} className="h-3 bg-gray-700 rounded w-full"></div>
					))}
				</div>
			</div>
		);
	}

	if (!ratings || ratings.totalReviews === 0) {
		return (
			<div className="bg-gray-800 rounded-lg p-4">
				<h3 className="text-lg font-semibold text-white mb-2">Movie Ratings</h3>
				<p className="text-gray-400">No ratings available yet. Be the first to rate this movie!</p>
			</div>
		);
	}

	return (
		<div className="bg-gray-800 rounded-lg p-4">
			<div className="flex items-center justify-between mb-4">
				<h3 className="text-lg font-semibold text-white">Movie Ratings</h3>
				<span className="text-sm text-gray-400">
					{ratings.totalReviews} review{ratings.totalReviews !== 1 ? 's' : ''}
				</span>
			</div>

			
			<div className="mb-4 p-3 bg-gray-700 rounded-lg">
				<div className="flex items-center justify-between">
					<span className="text-white font-medium">Overall Rating</span>
					<StarDisplay rating={ratings.overallAverage} />
				</div>
			</div>

			
			{mostRatedGenre && (
				<div className="mb-4 p-3 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Crown className="w-5 h-5 text-yellow-200" />
							<span className="text-white font-medium">
								Top Rated Genre: {mostRatedGenre.genre}
							</span>
						</div>
						<div className="flex items-center gap-1">
							<StarDisplay rating={mostRatedGenre.rating} />
							<span className="text-yellow-200 text-sm ml-2">
								({mostRatedGenre.reviewCount} reviews)
							</span>
						</div>
					</div>
				</div>
			)}

			
			<div className="space-y-2">
				<h4 className="text-md font-medium text-white mb-2">Genre Breakdown</h4>
				{Object.entries(ratings.averageRatings).map(([genre, rating]) => {
					const isTopRated = mostRatedGenre && genre === mostRatedGenre.genre;
					return (
						<div 
							key={genre} 
							className={`flex items-center justify-between py-2 border-b border-gray-700 last:border-b-0 ${
								isTopRated ? 'bg-yellow-600/20 px-3 rounded-md border-yellow-500/50' : ''
							}`}
						>
							<div className="flex items-center gap-2">
								{isTopRated && <Crown className="w-4 h-4 text-yellow-400" />}
								<span className={`capitalize ${isTopRated ? 'text-yellow-200 font-medium' : 'text-gray-300'}`}>
									{genre}
								</span>
							</div>
							<StarDisplay rating={parseFloat(rating)} />
						</div>
					);
				})}
			</div>

			
			<button
				onClick={() => setShowReviews(!showReviews)}
				className="mt-4 flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
			>
				<MessageSquare size={16} />
				{showReviews ? 'Hide Reviews' : 'Show Reviews'}
			</button>

			
			{showReviews && (
				<div className="mt-4 space-y-4 max-h-96 overflow-y-auto">
					{ratings.reviews.map((review) => (
						<div key={review._id} className="bg-gray-700 rounded-lg p-4">
							<div className="flex items-center justify-between mb-2">
								<span className="font-medium text-white">{review.username}</span>
								<span className="text-sm text-gray-400">
									{new Date(review.createdAt).toLocaleDateString()}
								</span>
							</div>
							
							<div className="space-y-2">
								{review.genreRatings.map((genreRating, index) => (
									<div key={index} className="border-l-2 border-red-500 pl-3">
										<div className="flex items-center justify-between mb-1">
											<span className="text-sm font-medium text-gray-300 capitalize">
												{genreRating.genre}
											</span>
											<StarDisplay rating={genreRating.rating} />
										</div>
										<p className="text-sm text-gray-400">{genreRating.review}</p>
									</div>
								))}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default MovieRatings;

