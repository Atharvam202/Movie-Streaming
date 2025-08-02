import { useState, useEffect } from "react";
import { Plus, Heart, Edit, Trash2, X } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { SMALL_IMG_BASE_URL } from "../utils/constants";
import { Link } from "react-router-dom";

const FavoriteListManager = ({ isVisible, onToggle, movieToAdd = null }) => {
	const [favoriteLists, setFavoriteLists] = useState([]);
	const [loading, setLoading] = useState(false);
	const [showCreateForm, setShowCreateForm] = useState(false);
	const [editingList, setEditingList] = useState(null);
	const [newListName, setNewListName] = useState("");
	const [newListDescription, setNewListDescription] = useState("");

	useEffect(() => {
		if (isVisible) {
			fetchFavoriteLists();
		}
	}, [isVisible]);

	const fetchFavoriteLists = async () => {
		setLoading(true);
		try {
			const response = await axios.get("/api/v1/favorites");
			if (response.data.success) {
				setFavoriteLists(response.data.lists);
			}
		} catch (error) {
			console.error("Error fetching favorite lists:", error);
			toast.error("Failed to load favorite lists");
		} finally {
			setLoading(false);
		}
	};

	const handleCreateList = async (e) => {
		e.preventDefault();
		if (!newListName.trim()) {
			toast.error("List name is required");
			return;
		}

		try {
			const response = await axios.post("/api/v1/favorites/create", {
				name: newListName.trim(),
				description: newListDescription.trim()
			});

			if (response.data.success) {
				toast.success("List created successfully!");
				setFavoriteLists([response.data.list, ...favoriteLists]);
				setNewListName("");
				setNewListDescription("");
				setShowCreateForm(false);
			}
		} catch (error) {
			console.error("Error creating list:", error);
			toast.error(error.response?.data?.message || "Failed to create list");
		}
	};

	const handleUpdateList = async (e) => {
		e.preventDefault();
		if (!newListName.trim()) {
			toast.error("List name is required");
			return;
		}

		try {
			const response = await axios.put(`/api/v1/favorites/${editingList._id}`, {
				name: newListName.trim(),
				description: newListDescription.trim()
			});

			if (response.data.success) {
				toast.success("List updated successfully!");
				setFavoriteLists(favoriteLists.map(list => 
					list._id === editingList._id ? response.data.list : list
				));
				setEditingList(null);
				setNewListName("");
				setNewListDescription("");
			}
		} catch (error) {
			console.error("Error updating list:", error);
			toast.error(error.response?.data?.message || "Failed to update list");
		}
	};

	const handleDeleteList = async (listId) => {
		if (!confirm("Are you sure you want to delete this list?")) return;

		try {
			const response = await axios.delete(`/api/v1/favorites/${listId}`);
			if (response.data.success) {
				toast.success("List deleted successfully!");
				setFavoriteLists(favoriteLists.filter(list => list._id !== listId));
			}
		} catch (error) {
			console.error("Error deleting list:", error);
			toast.error("Failed to delete list");
		}
	};

	const handleAddMovieToList = async (listId) => {
		if (!movieToAdd) return;

		try {
			const response = await axios.post(`/api/v1/favorites/${listId}/movies`, {
				movieId: movieToAdd.id.toString(),
				title: movieToAdd.title,
				poster_path: movieToAdd.poster_path,
				genres: movieToAdd.genres?.map(g => g.name) || []
			});

			if (response.data.success) {
				toast.success("Movie added to list!");
				fetchFavoriteLists(); // Refresh lists
			}
		} catch (error) {
			console.error("Error adding movie to list:", error);
			toast.error(error.response?.data?.message || "Failed to add movie to list");
		}
	};

	const handleRemoveMovieFromList = async (listId, movieId) => {
		try {
			const response = await axios.delete(`/api/v1/favorites/${listId}/movies/${movieId}`);
			if (response.data.success) {
				toast.success("Movie removed from list!");
				fetchFavoriteLists(); // Refresh lists
			}
		} catch (error) {
			console.error("Error removing movie from list:", error);
			toast.error("Failed to remove movie from list");
		}
	};

	const startEditList = (list) => {
		setEditingList(list);
		setNewListName(list.name);
		setNewListDescription(list.description);
		setShowCreateForm(false);
	};

	const cancelEdit = () => {
		setEditingList(null);
		setNewListName("");
		setNewListDescription("");
	};

	if (!isVisible) {
		return (
			<button
				onClick={onToggle}
				className="fixed top-20 left-4 z-40 bg-red-600 hover:bg-red-700 text-white p-3 
					rounded-full shadow-lg transition-colors"
			>
				<Heart size={20} />
			</button>
		);
	}

	return (
		<div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
			<div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
				<div className="flex justify-between items-center p-6 border-b border-gray-700">
					<h2 className="text-2xl font-bold text-white">
						{movieToAdd ? `Add "${movieToAdd.title}" to List` : "My Favorite Lists"}
					</h2>
					<button
						onClick={onToggle}
						className="text-gray-400 hover:text-white transition-colors"
					>
						<X size={24} />
					</button>
				</div>

				<div className="p-6">
					{/* Create/Edit Form */}
					{(showCreateForm || editingList) && (
						<form 
							onSubmit={editingList ? handleUpdateList : handleCreateList}
							className="mb-6 p-4 bg-gray-800 rounded-lg"
						>
							<h3 className="text-lg font-semibold text-white mb-4">
								{editingList ? "Edit List" : "Create New List"}
							</h3>
							<div className="space-y-4">
								<input
									type="text"
									placeholder="List name (e.g., 'Horror Favorites', 'Marvel Movies')"
									value={newListName}
									onChange={(e) => setNewListName(e.target.value)}
									className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-3 
										focus:outline-none focus:border-red-500"
									required
								/>
								<textarea
									placeholder="Description (optional)"
									value={newListDescription}
									onChange={(e) => setNewListDescription(e.target.value)}
									className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-3 
										focus:outline-none focus:border-red-500 resize-none"
									rows="3"
								/>
								<div className="flex gap-3">
									<button
										type="button"
										onClick={editingList ? cancelEdit : () => setShowCreateForm(false)}
										className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 
											rounded-md transition-colors"
									>
										Cancel
									</button>
									<button
										type="submit"
										className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 
											rounded-md transition-colors"
									>
										{editingList ? "Update List" : "Create List"}
									</button>
								</div>
							</div>
						</form>
					)}

					{/* Create New List Button */}
					{!showCreateForm && !editingList && (
						<button
							onClick={() => setShowCreateForm(true)}
							className="mb-6 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white 
								py-3 px-4 rounded-md transition-colors"
						>
							<Plus size={20} />
							Create New List
						</button>
					)}

					{/* Lists Display */}
					{loading ? (
						<div className="text-center text-gray-400 py-8">Loading...</div>
					) : favoriteLists.length === 0 ? (
						<div className="text-center text-gray-400 py-8">
							No favorite lists yet. Create your first list!
						</div>
					) : (
						<div className="space-y-4">
							{favoriteLists.map((list) => (
								<div key={list._id} className="bg-gray-800 rounded-lg p-4">
									<div className="flex justify-between items-start mb-3">
										<div>
											<h3 className="text-lg font-semibold text-white">{list.name}</h3>
											{list.description && (
												<p className="text-gray-400 text-sm">{list.description}</p>
											)}
											<p className="text-gray-500 text-xs mt-1">
												{list.movies.length} movie{list.movies.length !== 1 ? 's' : ''}
											</p>
										</div>
										<div className="flex gap-2">
											{movieToAdd && (
												<button
													onClick={() => handleAddMovieToList(list._id)}
													className="bg-green-600 hover:bg-green-700 text-white p-2 
														rounded-md transition-colors"
													title="Add movie to this list"
												>
													<Plus size={16} />
												</button>
											)}
											<button
												onClick={() => startEditList(list)}
												className="bg-blue-600 hover:bg-blue-700 text-white p-2 
													rounded-md transition-colors"
												title="Edit list"
											>
												<Edit size={16} />
											</button>
											<button
												onClick={() => handleDeleteList(list._id)}
												className="bg-red-600 hover:bg-red-700 text-white p-2 
													rounded-md transition-colors"
												title="Delete list"
											>
												<Trash2 size={16} />
											</button>
										</div>
									</div>

									{/* Movies in List */}
									{list.movies.length > 0 && (
										<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
											{list.movies.slice(0, 6).map((movie) => (
												<div key={movie.movieId} className="relative group">
													<Link to={`/watch/${movie.movieId}`}>
														<img
															src={SMALL_IMG_BASE_URL + movie.poster_path}
															alt={movie.title}
															className="w-full h-auto rounded-md hover:scale-105 transition-transform"
														/>
													</Link>
													<button
														onClick={() => handleRemoveMovieFromList(list._id, movie.movieId)}
														className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 
															text-white p-1 rounded-full opacity-0 group-hover:opacity-100 
															transition-opacity"
														title="Remove from list"
													>
														<X size={12} />
													</button>
													<p className="text-xs text-gray-300 mt-1 truncate" title={movie.title}>
														{movie.title}
													</p>
												</div>
											))}
											{list.movies.length > 6 && (
												<div className="flex items-center justify-center bg-gray-700 rounded-md 
													aspect-[2/3] text-gray-400 text-sm">
													+{list.movies.length - 6} more
												</div>
											)}
										</div>
									)}
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default FavoriteListManager;

