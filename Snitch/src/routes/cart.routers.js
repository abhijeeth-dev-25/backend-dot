import { Router } from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js'
import { addToCartValidator } from '../validators/cart.validator.js';

const router = Router();


/**
 * @method POST
 * @route /api/cart
 * @access Private
 * @description user can add items to cart
 */
router.post('/', authenticateUser, addToCartValidator )