import express from 'express';
import { authCheck , signup, login, logout } from '../controllers/auth.controller.js';
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

router.get('/signup', (req, res) => {
    res.send('Signup page or information');
});

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get("/authCheck", protectRoute, authCheck);


export default router;
