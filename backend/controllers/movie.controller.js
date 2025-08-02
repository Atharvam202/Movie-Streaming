import { fetchFromTMDB } from "../services/tmdb.services.js";

export async function getTrendingMovie(req, res) {
	try {
		const data = await fetchFromTMDB("https://api.themoviedb.org/3/trending/movie/day?language=en-US");
		const randomMovie = data.results[Math.floor(Math.random() * data.results?.length)];
		console.log(data.results)
		res.json({ success: true, content: randomMovie });
	} catch (error) {
		console.log(error)
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function getMovieTrailers(req, res) {
	const { id } = req.params;
	try {
		const data = await fetchFromTMDB(`https://api.themoviedb.org/3/movie/${id}/videos?language=en-US`);
		res.json({ success: true, trailers: data.results });
	} catch (error) {
		if (error.message.includes("404")) {
			return res.status(404).send(null);
		}

		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function getMovieDetails(req, res) {
	const { id } = req.params;
	try {
		const data = await fetchFromTMDB(`https://api.themoviedb.org/3/movie/${id}?language=en-US`);
		res.status(200).json({ success: true, content: data });
	} catch (error) {
		if (error.message.includes("404")) {
			return res.status(404).send(null);
		}

		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function getSimilarMovies(req, res) {
	const { id } = req.params;
	try {
		const data = await fetchFromTMDB(`https://api.themoviedb.org/3/movie/${id}/similar?language=en-US&page=1`);
		res.status(200).json({ success: true, similar: data.results });
	} catch (error) {
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

export async function getMoviesByCategory(req, res) {
	const { category } = req.params;
	try {
		const data = await fetchFromTMDB(`https://api.themoviedb.org/3/movie/${category}?language=en-US&page=1`);
		res.status(200).json({ success: true, content: data.results });
	} catch (error) {
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}
import Review from "../models/review.model.js";

export async function getMoviesByGenreAndRating(req, res) {
	try {
		const { genre, minRating = 0, maxRating = 5, page = 1 } = req.query;

		let tmdbUrl = `https://api.themoviedb.org/3/discover/movie?language=en-US&page=${page}&sort_by=popularity.desc`;
		
		if (genre && genre !== 'all') {
			const genreMap = {
				'action': 28,
				'adventure': 12,
				'animation': 16,
				'comedy': 35,
				'crime': 80,
				'documentary': 99,
				'drama': 18,
				'family': 10751,
				'fantasy': 14,
				'history': 36,
				'horror': 27,
				'music': 10402,
				'mystery': 9648,
				'romance': 10749,
				'science fiction': 878,
				'thriller': 53,
				'war': 10752,
				'western': 37
			};
			
			const genreId = genreMap[genre.toLowerCase()];
			if (genreId) {
				tmdbUrl += `&with_genres=${genreId}`;
			}
		}

		const tmdbData = await fetchFromTMDB(tmdbUrl);
		let movies = tmdbData.results || [];

		if (minRating > 0 || maxRating < 5) {
			const movieIds = movies.map(movie => movie.id.toString());
			
			const reviews = await Review.aggregate([
				{ $match: { movieId: { $in: movieIds } } },
				{
					$group: {
						_id: "$movieId",
						averageRating: { $avg: "$overallRating" },
						count: { $sum: 1 }
					}
				},
				{
					$match: {
						averageRating: { $gte: parseFloat(minRating), $lte: parseFloat(maxRating) }
					}
				}
			]);

			const ratedMovieIds = reviews.map(review => review._id);
			
			movies = movies.filter(movie => ratedMovieIds.includes(movie.id.toString()));
			
			movies = movies.map(movie => {
				const movieReview = reviews.find(review => review._id === movie.id.toString());
				return {
					...movie,
					averageRating: movieReview ? movieReview.averageRating.toFixed(1) : null,
					reviewCount: movieReview ? movieReview.count : 0
				};
			});
		}

		res.status(200).json({ 
			success: true, 
			content: movies,
			totalPages: tmdbData.total_pages,
			currentPage: parseInt(page),
			totalResults: movies.length
		});
	} catch (error) {
		console.error("Error in getMoviesByGenreAndRating:", error);
		res.status(500).json({ success: false, message: "Internal Server Error" });
	}
}

