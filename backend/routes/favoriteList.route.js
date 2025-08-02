import express from "express";
import {
    createFavoriteList,
    getUserFavoriteLists,
    getFavoriteListById,
    addMovieToFavoriteList,
    removeMovieFromFavoriteList,
    deleteFavoriteList,
    updateFavoriteList
} from "../controllers/favoriteList.controller.js";

const router = express.Router();

router.post("/create", createFavoriteList);
router.get("/", getUserFavoriteLists);
router.get("/:listId", getFavoriteListById);
router.put("/:listId", updateFavoriteList);
router.delete("/:listId", deleteFavoriteList);
router.post("/:listId/movies", addMovieToFavoriteList);
router.delete("/:listId/movies/:movieId", removeMovieFromFavoriteList);

export default router;

