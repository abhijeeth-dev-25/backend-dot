import bcrypt from 'bcrypt';
import { createAccessToken, createRefreshToken, readRefreshToken } from '../utils/auth.utils.js'
import userModel from "../models/user.model.js";


export const register = async (req, res) => {
    
        const { email, name, password } = req.body;
    
        const isUserAlreadyExits = await userModel.findOne({email});
    
        if(isUserAlreadyExits){
          return res.status(409).json({
            message: "An account with this email already exists",
            error : [
                {
                    path: "email",
                    msg: "An account with this email already exists"
                }
            ]
          })  
        }
    
        const user = await userModel.create({
            email,
            name,
            hash_password: await bcrypt.hash(password, 10)
        })

        const accessToken = createAccessToken({
            userId: user.id, 
            role: user.role
        })

        const refreshToken = createRefreshToken({
            userId: user.id,
            role: user.role
        })

        await userModel.findOneAndUpdate({email},{refreshToken})

        res.cookie("refreshToken", refreshToken, {httpOnly: true});
    
        return res.status(201).json({
            message: "User created successfully",
            success: true,
            data : {
                id : user.id,
                name : user.name,
                email : user.email,
            },
            accessToken
        })
    }
     

export const login = async (req, res) => {

    const { email, password } = req.body;

    const user = await userModel.findOne({email});

    if(!user){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.hash_password);

    if(!isPasswordValid){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const accessToken = createAccessToken({
        userId: user.id,
        role: user.role
    })

    const refreshToken = createRefreshToken({
        userId: user.id,
        role: user.role
    })

    await userModel.findOneAndUpdate({email},{refreshToken});

    res.cookie("refreshToken", refreshToken, {httpOnly: true});

    return res.status(200).json({
        message: "User logged in successfully",
        data: {
            id: user.id,
            email: user.email,
            name: user.name
        },
        accessToken
    })
}


export const refresh = async (req, res) => {

    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            message: "Refresh token required"
        })
    }

    try {

        const decodedToken = readRefreshToken(refreshToken);

        if(!decodedToken){
            return res.status(401).json({
                message: "Invalid refresh token"
            })
        }

        const { userId, role } = decodedToken;

        const user = await userModel.findById(userId);

        if( refreshToken != user.refreshToken){

            await userModel.findByIdAndUpdate(user._id, {refreshToken: null});

            return res.status(401).json({
                message: "Invalid refresh token",
            })
        }

        const newAccessToken = createAccessToken({
            userId,
            role
        });

        const newRefreshToken = createRefreshToken({
            userId,
            role
        })

        await userModel.findByIdAndUpdate(user._id, { refreshToken: newRefreshToken })

        res.cookie("refreshToken", newRefreshToken, {httpOnly: true});

        return res.status(200).json({
            message: "Token rotated succesfully",
            data: {
                email: user.email,
                name: user.name,
                id: user._id,
            },
            accessToken: newAccessToken
        })
    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        })
        
    }
}


export const getMe = async (req, res) => {

    const { userId } = req.user;

    const user = await userModel.findById(userId);

    if(!user){
        return res.status(404).json({
            message: "User Not found!"
        })
    }

    return res.status(200).json({
        message: "User data fetch successfully",
        data: {
            email: user.email,
            name: user.name,
            id: user._id
        }
    })
}