import { Router } from 'express';
import { authenticateUser } from '../middleware/authMiddleware.js'
import { addToCartValidator } from '../validators/cart.validator.js';
import { addToCart, getCart } from '../controllers/cart.controller.js';

const router = Router();


/**
 * @method POST
 * @route /api/cart
 * @access Private
 * @description user can add items to cart
 */
router.post('/', authenticateUser, addToCartValidator, addToCart);

/**
 * @method GET
 * @route /api/cart
 * @access Private
 * @description user can get their cart
 */
router.get('/', authenticateUser, getCart)