import { body, validationResult } from 'express-validator';

export const registerValidator = [

    body('email')
        .exists().withMessage("Email is required").bail()
        .trim()
        .isEmail().withMessage("Enter valid email address"),
    body('name')
        .exists().withMessage("Name is required").bail()
        .isString().withMessage("Name must be string").bail()
        .trim()
        .isLength({min: 3, max:50}).withMessage("Name must be in between 3 to 50 characters"),
    body('password')
        .exists().withMessage("Password is required").bail()
        .isString().withMessage("Password must be string").bail()
        .trim()
        .isLength({min:6}).withMessage("Password must be of at least 6 characters"),
    (req, res, next) => {

        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(400).json({
                message: "Invalid request",
                errors: errors.array()
            })
        }
        next();
    }
]

export const loginValidator = [

    body('email')
        .exists().withMessage("Email is required").bail()
        .trim()
        .isEmail().withMessage("Enter valid email address").bail(),
    body('password')
        .exists().withMessage("password is require").bail()
        .isString().withMessage("Password must be string").bail()
        .trim()
        .isLength({min:6}).withMessage("Password must be of at least 6 characters").bail(),
    (req,res,next) => {

        const errors = validationResult(req);

        if(!errors.isEmpty()){

            return res.status(400).json({
                message: "Invalid request",
                errors: errors.array()
            })
        }
        next();
    }
]