import mongoose from 'mongoose';

const favoriteListSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movies: [{
        movieId: { type: String, required: true },
        title: { type: String, required: true },
        poster_path: { type: String },
        genres: [{ type: String }],
        addedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

favoriteListSchema.index({ name: 1, userId: 1 }, { unique: true });

const FavoriteList = mongoose.model('FavoriteList', favoriteListSchema);
export default FavoriteList;

