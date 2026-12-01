import mongoose from "mongoose";
const reviewSchema=new mongoose.Schema({
    event:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Event',
        required:true
    },
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Student',
        required:true
    },
    club:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Club',
        required:true
    },
    rating:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    comment:{
        type:String,
        required:true,
        trim:true,
        minlength:5,
        maxlength:1000
    },
    sentiment:{
        type:String,
        enum:["positive","negative","neutral","pending"],
        default:"pending"
    },
    sentimentScore:{
        type:Number,
        default:null
    }
},{timestamps:true});
reviewSchema.index({event:1,student:1},{unique:true});
const reviewModel=mongoose.model("Review",reviewSchema);
export default reviewModel;