import mongoose from "mongoose";
const clubSchema = new mongoose.Schema({
  clubName: { type: String, required: true },
  clubEmail: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^[a-zA-Z0-9._%+-]+@kiet\.edu$/, "Only @kiet.edu emails allowed"]
  },
  password: { type: String, required: true },
  role: { type: String, default: "clubAdmin" },
  description:{type:String,default:""},
  heroImage:{type:String,default:""},
  logo:{type:String,default:""},
  category:{type:String,default:""},
  phone:{type:String,default:""},
  links:{
    instagram:{type:String,default:""},
    linkedin:{type:String,default:""},
    website:{type:String,default:""},
  },
  coreTeam: [
    {
      name: { type: String, required: true, trim: true },
      designation: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      profileLink: { type: String, default: "", trim: true }
    }
  ],

  // Complete club membership list
  members: [
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, default:"", trim: true, lowercase: true },

      // Keep these temporarily for compatibility with existing records
      position: { type: String, default: "" },
      profilePic: { type: String, default: "" }
    }
  ],
}, { timestamps: true });
export default mongoose.model('Club',clubSchema);