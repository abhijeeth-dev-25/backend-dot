import { body, validationResult } from "express-validator";

export const createProductValidator = [
    body("title")
        .exists().withMessage("Title is required").bail()
        .isString().withMessage("Title must be a string").bail()
        .trim()
        .isLength({min: 5, max: 50}).withMessage("Title must be between 3 and 30 characters long").bail()
        .isAlpha("en-US", {ignore: " -"}).withMessage("Title must contain only alphabets"),
    body("description")
        .exists().withMessage("Description is required").bail()
        .isString().withMessage("Description must be a string").bail()
        .trim()
        .isLength({min: 10, max: 100}).withMessage("Description must be between 10 and 100 characters long").bail()
        .isAlphanumeric("en-US", {ignore: " ,."}).withMessage("Description must contain onlyalphabets and spaces"),
    body("price.amount")
        .exists().withMessage("Price amount is required").bail()
        .isFloat({min: 0}).withMessage("Price must be floating number and must be greater then 0"),
    body("price.currency")
        .exists().withMessage("Price currency is required").bail()
        .isString().withMessage("Price currency must be string").bail()
        .isIn(["INR","USD"]).withMessage("Invalid currency"),
    body("sizes")
        .exists().withMessage("Size is required").bail()
        .isArray().withMessage("Size must be array"),
    body("sizes.*.size")
        .exists().withMessage("Size must be present in every entry of sizes array").bail()
        .isString().withMessage("Size must be string")
        .trim()
        .isIn(["XS", "S", "M", "L", "XL", "XXL"]).withMessage("Size must be one of these XS, S, M, L, XL, XXL"),
    body("size.*.stock")
        .exists().withMessage("Stock is required for every size").bail()
        .isInt().withMessage("Stock must be integer"),
    (req, res, next) => {

        const error = validationResult(req);

        if(!error.isEmpty()){

            return res.status(400).json({
                message: "Invalid request",
                error: error.array()
            })

        }

        next();
    }




]