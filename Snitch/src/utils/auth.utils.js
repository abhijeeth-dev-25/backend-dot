import config from "../config/config.js";
import jwt from "jsonwebtoken";


export const createAccessToken = ({userId, role}) => {

    const accessToken = jwt.sign({userId, role}, config.ACCESS_TOKEN_SECRET,{expiresIn: "15min"})
    return accessToken;
}

export const readAccessToken = (accessToken) => {

    const decodedToken = jwt.verify(accessToken, config.ACCESS_TOKEN_SECRET);
    return decodedToken;
}

export const createRefreshToken = ({userId, role}) => {

    const refreshToken = jwt.sign({userId, role}, config.REFRESH_TOKEN_SECRET, { expiresIn: "30d"})
    return refreshToken;
}

export const readRefreshToken = (refreshToken) => {

    const decodedToken = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
    return decodedToken;
}
