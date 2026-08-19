import mongoose from "mongoose";
const postSchema=new mongoose.Schema({
    club:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Club",
        required:true
    },
    caption:{type:String,default:"",trim:true},
    images:[{url:String,
        public_id:String,
    }]
},{timestamps:true})
export default mongoose.model("Post",postSchema);