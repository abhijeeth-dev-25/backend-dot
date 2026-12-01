import mongoose from "mongoose";
import config from './config.js'

const connectDB = async () => {
    try{
        await mongoose.connect(config.MONGODB_URL);
        console.log("mongodb connected");
    }catch(err){
        console.log(err);
    }
}

export default connectDB;