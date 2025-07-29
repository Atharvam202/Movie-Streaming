import { ENV_VARS } from "../config/envVars.js";
import axios from "axios";
export const fetchFromTMDB = async (url) => {
	try {
		console.log(ENV_VARS.TMDB_API_KEY);
	  const options = {
		headers: {
		  accept: "application/json",
		  Authorization: "Bearer " + ENV_VARS.TMDB_API_KEY,
		},
	  };
  
	  const response = await axios.get(url, options);
	  return response.data;
	} catch (error) {
	  console.error("TMDB API Error:", error.response?.data || error.message);
	  throw new Error("Failed to fetch data from TMDB");
	}
  };
  