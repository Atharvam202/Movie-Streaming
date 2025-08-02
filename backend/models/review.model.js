import mongoose from 'mongoose';

const genreRatingSchema = new mongoose.Schema({
    genre: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, required: true }
});

const reviewSchema = new mongoose.Schema({
    movieId: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    genreRatings: [genreRatingSchema],
    overallRating: { type: Number, required: true, min: 1, max: 5 }
}, { timestamps: true });

reviewSchema.index({ movieId: 1, userId: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);
export default Review;

