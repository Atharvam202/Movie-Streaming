import { useState } from "react";
import { Star, X } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const GenreRatingForm = ({ movieId, movieTitle, genres, onClose, onSubmitSuccess }) => {
	const [genreRatings, setGenreRatings] = useState(
		genres.map(genre => ({
			genre: genre.name,
			rating: 0,
			review: ""
		}))
	);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleRatingChange = (genreIndex, rating) => {
		const updatedRatings = [...genreRatings];
		updatedRatings[genreIndex].rating = rating;
		setGenreRatings(updatedRatings);
	};

	const handleReviewChange = (genreIndex, review) => {
		const updatedRatings = [...genreRatings];
		updatedRatings[genreIndex].review = review;
		setGenreRatings(updatedRatings);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		
		const invalidGenres = genreRatings.filter(gr => gr.rating === 0 || gr.review.trim() === "");
		if (invalidGenres.length > 0) {
			toast.error("Please provide ratings and reviews for all genres");
			return;
		}

		setIsSubmitting(true);
		try {
			const response = await axios.post("/api/v1/review/submit", {
				movieId,
				genreRatings: genreRatings.filter(gr => gr.rating > 0 && gr.review.trim() !== "")
			});

			if (response.data.success) {
				toast.success("Review submitted successfully!");
				onSubmitSuccess();
				onClose();
			}
		} catch (error) {
			console.error("Error submitting review:", error);
			toast.error(error.response?.data?.message || "Failed to submit review");
		} finally {
			setIsSubmitting(false);
		}
	};

	const StarRating = ({ rating, onRatingChange, genreIndex }) => {
		return (
			<div className="flex gap-1">
				{[1, 2, 3, 4, 5].map((star) => (
					<Star
						key={star}
						className={`w-6 h-6 cursor-pointer transition-colors ${
							star <= rating 
								? "fill-yellow-400 text-yellow-400" 
								: "text-gray-400 hover:text-yellow-400"
						}`}
						onClick={() => onRatingChange(genreIndex, star)}
					/>
				))}
			</div>
		);
	};

	return (
		<div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
			<div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
				<div className="flex justify-between items-center p-6 border-b border-gray-700">
					<h2 className="text-2xl font-bold text-white">Rate "{movieTitle}"</h2>
					<button
						onClick={onClose}
						className="text-gray-400 hover:text-white transition-colors"
					>
						<X size={24} />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="p-6">
					<p className="text-gray-300 mb-6">
						Rate each genre of this movie out of 5 stars and share your thoughts about each genre.
					</p>

					<div className="space-y-6">
						{genreRatings.map((genreRating, index) => (
							<div key={index} className="border border-gray-700 rounded-lg p-4">
								<div className="flex items-center justify-between mb-3">
									<h3 className="text-lg font-semibold text-white capitalize">
										{genreRating.genre}
									</h3>
									<StarRating
										rating={genreRating.rating}
										onRatingChange={handleRatingChange}
										genreIndex={index}
									/>
								</div>
								
								<textarea
									value={genreRating.review}
									onChange={(e) => handleReviewChange(index, e.target.value)}
									placeholder={`Share your thoughts about the ${genreRating.genre} aspects of this movie...`}
									className="w-full bg-gray-800 text-white border border-gray-600 rounded-md p-3 
										focus:outline-none focus:border-red-500 resize-none"
									rows="3"
									required
								/>
							</div>
						))}
					</div>

					<div className="flex gap-4 mt-8">
						<button
							type="button"
							onClick={onClose}
							className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 px-6 
								rounded-md transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isSubmitting}
							className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-800 
								disabled:cursor-not-allowed text-white py-3 px-6 rounded-md transition-colors"
						>
							{isSubmitting ? "Submitting..." : "Submit Review"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default GenreRatingForm;

