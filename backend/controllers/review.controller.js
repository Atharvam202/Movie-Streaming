import Review from "../models/review.model.js";
import User from "../models/user.model.js";

export async function submitReview(req, res) {
    try {
        const { movieId, genreRatings } = req.body;
        const userId = req.user._id;

        if (!movieId || !genreRatings || !Array.isArray(genreRatings) || genreRatings.length === 0) {
            return res.status(400).json({ success: false, message: "Movie ID and genre ratings are required" });
        }

        for (const genreRating of genreRatings) {
            if (!genreRating.genre || !genreRating.rating || !genreRating.review) {
                return res.status(400).json({ success: false, message: "Each genre must have a rating and review" });
            }
            if (genreRating.rating < 1 || genreRating.rating > 5) {
                return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
            }
        }

        const overallRating = genreRatings.reduce((sum, gr) => sum + gr.rating, 0) / genreRatings.length;

        const existingReview = await Review.findOne({ movieId, userId });

        if (existingReview) {
            existingReview.genreRatings = genreRatings;
            existingReview.overallRating = overallRating;
            await existingReview.save();
            
            return res.status(200).json({ 
                success: true, 
                message: "Review updated successfully",
                review: existingReview 
            });
        } else {
            const newReview = new Review({
                movieId,
                userId,
                genreRatings,
                overallRating
            });

            await newReview.save();
            
            return res.status(201).json({ 
                success: true, 
                message: "Review submitted successfully",
                review: newReview 
            });
        }
    } catch (error) {
        console.error("Error in submitReview:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function getMovieReviews(req, res) {
    try {
        const { movieId } = req.params;

        if (!movieId) {
            return res.status(400).json({ success: false, message: "Movie ID is required" });
        }

        const reviews = await Review.find({ movieId }).populate('userId', 'username');

        if (reviews.length === 0) {
            return res.status(200).json({ 
                success: true, 
                message: "No reviews found for this movie",
                averageRatings: {},
                overallAverage: 0,
                totalReviews: 0,
                reviews: []
            });
        }

        const genreAverages = {};
        const genreCounts = {};

        reviews.forEach(review => {
            review.genreRatings.forEach(genreRating => {
                const genre = genreRating.genre;
                if (!genreAverages[genre]) {
                    genreAverages[genre] = 0;
                    genreCounts[genre] = 0;
                }
                genreAverages[genre] += genreRating.rating;
                genreCounts[genre]++;
            });
        });

        const averageRatings = {};
        Object.keys(genreAverages).forEach(genre => {
            averageRatings[genre] = (genreAverages[genre] / genreCounts[genre]).toFixed(1);
        });

        const overallAverage = (reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length).toFixed(1);

        res.status(200).json({
            success: true,
            averageRatings,
            overallAverage: parseFloat(overallAverage),
            totalReviews: reviews.length,
            reviews: reviews.map(review => ({
                _id: review._id,
                username: review.userId.username,
                genreRatings: review.genreRatings,
                overallRating: review.overallRating,
                createdAt: review.createdAt
            }))
        });
    } catch (error) {
        console.error("Error in getMovieReviews:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function getMostRatedGenre(req, res) {
    try {
        const { movieId } = req.params;

        if (!movieId) {
            return res.status(400).json({ success: false, message: "Movie ID is required" });
        }

        const reviews = await Review.find({ movieId });

        if (reviews.length === 0) {
            return res.status(200).json({ 
                success: true, 
                message: "No reviews found for this movie",
                mostRatedGenre: null
            });
        }

        const genreRatings = {};
        const genreCounts = {};

        reviews.forEach(review => {
            review.genreRatings.forEach(genreRating => {
                const genre = genreRating.genre;
                if (!genreRatings[genre]) {
                    genreRatings[genre] = 0;
                    genreCounts[genre] = 0;
                }
                genreRatings[genre] += genreRating.rating;
                genreCounts[genre]++;
            });
        });

        let mostRatedGenre = null;
        let highestRating = 0;

        Object.keys(genreRatings).forEach(genre => {
            const averageRating = genreRatings[genre] / genreCounts[genre];
            if (averageRating > highestRating) {
                highestRating = averageRating;
                mostRatedGenre = {
                    genre,
                    rating: parseFloat(averageRating.toFixed(1)),
                    reviewCount: genreCounts[genre]
                };
            }
        });

        res.status(200).json({
            success: true,
            mostRatedGenre
        });
    } catch (error) {
        console.error("Error in getMostRatedGenre:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}


export async function getUserReview(req, res) {
    try {
        const { movieId } = req.params;
        const userId = req.user._id;

        if (!movieId) {
            return res.status(400).json({ success: false, message: "Movie ID is required" });
        }

        const review = await Review.findOne({ movieId, userId });

        if (!review) {
            return res.status(404).json({ success: false, message: "No review found" });
        }

        res.status(200).json({
            success: true,
            review
        });
    } catch (error) {
        console.error("Error in getUserReview:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

