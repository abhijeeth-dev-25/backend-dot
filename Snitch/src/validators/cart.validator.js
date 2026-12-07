import { body, validationResult } from "express-validator";

export const addToCartValidator = [

    body("productId")
        .exists().withMessage("Product id is required")
        .isString().withMessage("Product id must be a string")
        .isMongoId().withMessage("Enter a valid product ID"),
    body("quantity")
        .exists().withMessage("Quantity is required")
        .isInt({ min: 1}).withMessage("Quantity must be an integer and greater then 1"),
    body("size")
        .exists().withMessage("Size is required")
        .isString().withMessage("Size must be a string")
        .isIn([ "XS", "S", "M", "L", "XL", "XXL" ]).withMessage("Size must be one of XS, S, M, L, XL, XXL"),
    (req,res,next) => {
        const error = validationResult(req);

        if(!error.isEmpty()){
            return res.status(400).json({
                message: "validation failed",
                errors: error.array()
            })
        }

        next();
    }
    
]
