import { readAccessToken } from "../utils/auth.utils.js";

export const authenticateUser = async(req,res,next) => {

    const accessToken = req.headers.authorization?.split(" ")[1];

    if(!accessToken){
        return res.status(401).json({
            message: "Unauthorized: missing access token"
        })
    }

    try {

        const decodedToken = readAccessToken(accessToken);

        req.user = decodedToken;

        next();  
        
    } catch (error) {

        return res.status(401).json({
            message: "Unauthorized: Invalid access token"
        })
        
    }
    
}

export const authenticateRole = async (req,res,next) => {

    if(req.user.role !== "seller"){
        return res.status(401).json({
            message: "Unauthorized: Invalid role"
        })
    }

    next();

}