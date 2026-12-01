import { Router } from "express";
import { registerValidator, loginValidator } from "../validators/auth.validator.js";
import { register, login, refresh, getMe } from "../controllers/auth.controller.js";
import { authenticateUser } from '../middleware/auth.middleware.js';


const router = Router();

/**
 * @POST /api/auth/register
 * @param Express req
 * @param req.body = { name, email, password }
 * @response res.status = 201 (if successful)
 */
router.post('/register', registerValidator, register );

/**
 * @POST /api/auth/login
 * @param Express req
 * @param req.body = {email, password}
 * @response res.status = 200 (if successful)
 */
router.post('/login', loginValidator, login );

/**
 * @POST /api/auth/refresh
 * @response res.status = 200 (if successful)
 */
router.post('/refresh', refresh );

/**
 * @GET /api/auth/me    
 * @param Express req
 * @middleware authenticateUser
 * @response res.status = 200 (if successful)
 */
router.get('/me', authenticateUser, getMe );


export default router;