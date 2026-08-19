import mongoose from "mongoose";
const speakerSchema=new mongoose.Schema({
    name:{type:String,required:true},
    profilepic:{type:String,required:true},
    linkedin:{type:String},
    tags:[{type:String}]
});
const partnerSchema=new mongoose.Schema({
    name:{type:String,required:true},
    logo:{type:String,required:true}
});
const eventSchema=new mongoose.Schema({
    title:{type:String,required:true},
    heroimage:{type:String,required:true},
    date:{type:Date,required:true},
    duration:{type:Number,required:true},
    location:{type:String,required:true},
    mode:{type:String,enum:['online','offline','hybrid'],required:true},
    about:{type:String,required:true},
    speakers:[speakerSchema],
    benefits:[{type:String}],
    partners:[partnerSchema],
    timings:{type:String},
    createdby:{type:mongoose.Schema.Types.ObjectId,ref:'Club'},
    seats:{type:Number,default:null},
    eligibility:{type:[String],default:["all"]},
    registered:[{type:mongoose.Schema.Types.ObjectId,ref:'Student'}],
    attended:[{type:mongoose.Schema.Types.ObjectId,ref:'Student'}]
},{timestamps:true});
export default mongoose.model('Event',eventSchema);