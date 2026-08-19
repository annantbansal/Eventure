import mongoose from "mongoose";
const studentSchema=new mongoose.Schema({
    name:{type:String,required:true},
    email:{
        type:String,
        required:true,
        unique:true,
        match:[/^[a-zA-Z0-9._%+-]+@kiet\.edu$/,"only kiet official emails allowed"]
    },
    phone:{type:String,required:true,unique:true},
    rollno:{type:String,required:true,unique:true},
    year:{type:String,required:true},
    branch:{type:String,required:true},
    password:{type:String,required:true},
    //profile
    bio:{type:String,default:""},
    bio: { type: String, default: "" },
  heroImage: { type: String, default: "" },
  profilePic: { type: String, default: "" },
  interests: { type: [String], default: [] },
  links: {
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    leetcode: { type: String, default: "" },
    gfg: { type: String, default: "" },
    codeforces: { type: String, default: "" },
    hackerrank: { type: String, default: "" },
    portfolio: { type: String, default: "" }
  },
},{timestamps:true});
export default mongoose.model('Student',studentSchema);