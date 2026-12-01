import { Router } from "express";
import { createProductValidator} from '../validators/product.validator.js'
import { authenticateRole,authenticateUser } from '../middleware/auth.middleware.js'
import { createProduct, listAllProducts, listProducts, publishProduct, unpublishProduct } from '../controllers/product.controller.js'
import multer from 'multer';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        files: 5,
        fileSize: 2 * 1024 * 1024
    }
})

const router = Router();


/**
 * @method POST
 * @route /api/products/create
 * @description Seller create product
 * @access private
 */
router.post("/create", 
    authenticateUser, 
    authenticateRole, 
    upload.array("images"),
    (req,res,next) => {
        req.body?.price && (req.body.price = JSON.parse(req.body.price))
        req.body?.sizes && (req.body.sizes = JSON.parse(req.body.sizes))
        next()
    },
    createProductValidator, 
    createProduct);

/**
 * @method GET 
 * @route /api/products
 * @description List published products
 * @access public
 */
router.get("/", authenticateUser, listProducts);

/**
 * @method GET
 * @route /api/products/all
 * @description List all published products
 * @access private 
 */
router.get("/all", authenticateUser, authenticateRole, listAllProducts );

/**
 * @method POST
 * @route /api/products/publish/:id
 * @description Publish a product by ID
 * @access private
 */
router.post("/publish/:id", authenticateUser, authenticateRole, publishProduct);

/**
 * @method POST
 * @route /api/products/unpublish/:id
 * @description Unpublish a product by ID
 * @access private
 */
router.post("/unpublish/:id", authenticateUser, authenticateRole, unpublishProduct);


export default router;