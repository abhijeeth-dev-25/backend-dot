import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    email : {
        type: String,
        required: true,
        unique: true,
    },
    name : {
        type: String,
        required: true,
        min : 3
    },
    hash_password : {
        type: String,
        required : true,
        min : 6
    },
    role : {
        type : String,
        default : "user",
        enum : ["user", "seller"]
    },
    refreshToken : {
        type : String,
    }
})

const userModel = mongoose.model('user', userSchema);

export default userModel;