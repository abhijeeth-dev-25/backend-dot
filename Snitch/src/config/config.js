import dontenv from 'dotenv';

dontenv.config();


const config = {
    PORT : process.env.PORT,
    MONGODB_URL : process.env.MONGODB_URL,
    ACCESS_TOKEN_SECRET : process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET : process.env.REFRESH_TOKEN_SECRET,
    IMAGEKIT_PRIVATE_KEY : process.env.IMAGEKIT_PRIVATE_KEY
}


export default config;
