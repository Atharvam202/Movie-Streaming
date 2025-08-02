import FavoriteList from "../models/favoriteList.model.js";

export async function createFavoriteList(req, res) {
    try {
        const { name, description } = req.body;
        const userId = req.user._id;

        if (!name || name.trim() === "") {
            return res.status(400).json({ success: false, message: "List name is required" });
        }

        const existingList = await FavoriteList.findOne({ name: name.trim(), userId });
        if (existingList) {
            return res.status(400).json({ success: false, message: "A list with this name already exists" });
        }

        const newList = new FavoriteList({
            name: name.trim(),
            description: description || "",
            userId,
            movies: []
        });

        await newList.save();

        res.status(201).json({
            success: true,
            message: "Favorite list created successfully",
            list: newList
        });
    } catch (error) {
        console.error("Error in createFavoriteList:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function getUserFavoriteLists(req, res) {
    try {
        const userId = req.user._id;

        const lists = await FavoriteList.find({ userId }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            lists
        });
    } catch (error) {
        console.error("Error in getUserFavoriteLists:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function getFavoriteListById(req, res) {
    try {
        const { listId } = req.params;
        const userId = req.user._id;

        const list = await FavoriteList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ success: false, message: "Favorite list not found" });
        }

        res.status(200).json({
            success: true,
            list
        });
    } catch (error) {
        console.error("Error in getFavoriteListById:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function addMovieToFavoriteList(req, res) {
    try {
        const { listId } = req.params;
        const { movieId, title, poster_path, genres } = req.body;
        const userId = req.user._id;

        if (!movieId || !title) {
            return res.status(400).json({ success: false, message: "Movie ID and title are required" });
        }

        const list = await FavoriteList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ success: false, message: "Favorite list not found" });
        }

        const existingMovie = list.movies.find(movie => movie.movieId === movieId);
        if (existingMovie) {
            return res.status(400).json({ success: false, message: "Movie is already in this list" });
        }

        list.movies.push({
            movieId,
            title,
            poster_path: poster_path || "",
            genres: genres || [],
            addedAt: new Date()
        });

        await list.save();

        res.status(200).json({
            success: true,
            message: "Movie added to favorite list successfully",
            list
        });
    } catch (error) {
        console.error("Error in addMovieToFavoriteList:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function removeMovieFromFavoriteList(req, res) {
    try {
        const { listId, movieId } = req.params;
        const userId = req.user._id;

        const list = await FavoriteList.findOne({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ success: false, message: "Favorite list not found" });
        }

        list.movies = list.movies.filter(movie => movie.movieId !== movieId);

        await list.save();

        res.status(200).json({
            success: true,
            message: "Movie removed from favorite list successfully",
            list
        });
    } catch (error) {
        console.error("Error in removeMovieFromFavoriteList:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function deleteFavoriteList(req, res) {
    try {
        const { listId } = req.params;
        const userId = req.user._id;

        const list = await FavoriteList.findOneAndDelete({ _id: listId, userId });

        if (!list) {
            return res.status(404).json({ success: false, message: "Favorite list not found" });
        }

        res.status(200).json({
            success: true,
            message: "Favorite list deleted successfully"
        });
    } catch (error) {
        console.error("Error in deleteFavoriteList:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export async function updateFavoriteList(req, res) {
    try {
        const { listId } = req.params;
        const { name, description } = req.body;
        const userId = req.user._id;

        if (!name || name.trim() === "") {
            return res.status(400).json({ success: false, message: "List name is required" });
        }

        const existingList = await FavoriteList.findOne({ 
            name: name.trim(), 
            userId, 
            _id: { $ne: listId } 
        });
        if (existingList) {
            return res.status(400).json({ success: false, message: "A list with this name already exists" });
        }

        const list = await FavoriteList.findOneAndUpdate(
            { _id: listId, userId },
            { 
                name: name.trim(), 
                description: description || "" 
            },
            { new: true }
        );

        if (!list) {
            return res.status(404).json({ success: false, message: "Favorite list not found" });
        }

        res.status(200).json({
            success: true,
            message: "Favorite list updated successfully",
            list
        });
    } catch (error) {
        console.error("Error in updateFavoriteList:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

