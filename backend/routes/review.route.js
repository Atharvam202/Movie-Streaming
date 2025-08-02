import express from "express";
import {
    submitReview,
    getMovieReviews,
    getUserReview,
    getMostRatedGenre
} from "../controllers/review.controller.js";

const router = express.Router();

router.post("/submit", submitReview);
router.get("/movie/:movieId", getMovieReviews);
router.get("/user/:movieId", getUserReview);
router.get("/most-rated-genre/:movieId", getMostRatedGenre);

export default router;

