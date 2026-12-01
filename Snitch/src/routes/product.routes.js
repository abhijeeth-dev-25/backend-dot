import { Router } from "express";
import { createProductValidator} from '../validators/product.validator.js'
import { authenticateRole,authenticateUser } from '../middleware/auth.middleware.js'
import { createProduct } from '../controllers/product.controller.js'
import multer from 'multer';

const upload = multer({
    storage: multer.diskStorage(),
    limits: {
        files: 5,
        fileSize: 2 * 1024 * 1024
    }
})

const router = Router();

router.post("/create", 
    authenticateUser, 
    authenticateRole, 
    upload.array("images"),
    (req,res,next) => {
        req.body?.price && (req.body.price = JSON.parse(req.body.price))
        req.body?.stock && (req.body.stock = JSON.parse(req.body.stock))
        next()
    },
    createProductValidator, 
    createProduct);




export default router;