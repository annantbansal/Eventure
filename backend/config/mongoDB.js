import mongoose from "mongoose";
const connectDB=async()=>{
    try {
        mongoose.connection.on('connected',()=>{
            console.log("DB connected");
        })
        await mongoose.connect(process.env.MONGODB_URL);
        mongoose.connection.on('error',()=>{
            console.log("CONNECTION TO DB FAILED");
        })
    } catch (error) {
        console.log('connection failed',error);
    }
}
export default connectDB;