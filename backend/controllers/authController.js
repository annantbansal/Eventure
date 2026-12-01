import Student from "../models/studentModel.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import clubModel from "../models/clubModel.js";
import studentModel from "../models/studentModel.js";
import { cloudinary } from "../config/cloudinary.js";
import eventModel from "../models/eventModel.js";
import reviewModel from "../models/reviewModel.js";
const generateToken=(id,role)=>{
    return jwt.sign({id,role},process.env.JWT_SECRET);
}
export const studentSignup=async(req,res)=>{
    try {
        const {email,name,phone,rollno,year,branch,password}=req.body;
        const existing=await Student.findOne({$or:[{email},{phone},{rollno}]});
        if(existing){
            return res.status(400).json({
                success:false,
                message:'studnet already exists'
            })
        }
        if(password.length<8){
            return res.status(400).json({
                success:false,
                message:'password must be of 8 characters'
            })
        }
        const salt=await bcrypt.genSalt(10);
        const hashedpassword=await bcrypt.hash(password,salt);
        const newUser=new Student({
            name,
            email,
            phone,
            rollno,
            year,
            branch,
            password:hashedpassword
        })
        const user=await newUser.save();
        const token=generateToken(user._id,'student');
        return res.status(200).json({
            success:true,
            message:"Signup Successful",
            role:'student',
            token
        })

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}
export const clubSignup=async(req,res)=>{
    try {
        const {clubName,clubEmail,password,role}=req.body;
        const existing=await clubModel.findOne({clubEmail});
        if(existing){
            return res.status(400).json({
                success:false,
                message:'CLUB ALREADY REGISTERED'
            })
        }
        const salt=await bcrypt.genSalt(10);
        const hashedpassword=await bcrypt.hash(password,salt);
        const newClub=new clubModel({
            clubName,
            clubEmail,
            password:hashedpassword,
            role
        });
        const club=await newClub.save();
        const token=generateToken(club._id,'club');
        return res.status(200).json({
            success:true,
            message:"club registered successfully",
            role:'club',
            token
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}
export const login=async(req,res)=>{
    try {
        const {email,password}=req.body;
    let account=await Student.findOne({email});
    let role="student";
    if(!account){
        account=await clubModel.findOne({clubEmail:email});
        role="club";
    }
    if(!account){
        return res.status(400).json({
            success:false,
            message:'no account found'
        })
    }
    const isMatch=await bcrypt.compare(password,account.password);
    if(!isMatch){
        return res.status(400).json({
            success:false,
            message:"INVALID CREDENTIALS"
        })
    }else{
        const token=generateToken(account._id,role);
        return res.status(200).json({
            success:true,
            message:'login successful',
            role,
            token
        })
    }
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message
        })
    } 
}
export const fetchuser=async(req,res)=>{
    try {
        const authheader=req.headers.authorization;
        if(!authheader||!authheader.startsWith('Bearer ')){
            return res.status(401).json({
                success:false,
                message:'no token provided'
            })
        }
        const token=authheader.split(" ")[1];
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        let user=await Student.findOne({_id:decoded.id});
        let role='student';
        if(!user){
           user=await clubModel.findOne({_id:decoded.id});
           role='club';
        }
        if(!user){
             return res.status(400).json({
                success:false,
                message:'no user found'
            })
        }
        return res.status(200).json({
            success:true,
            message:'user details fetched',
            name:(role=='student')?user.name:user.clubName,
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message
        })
    }
}
export const updateProfile=async(req,res)=>{
    try {
        const userId=req.user.id;
        const student=await studentModel.findById(userId);
        if(!student){
            return res.status(404).json({
                success:false,
                message:"Student Not Found!"
            })
        }
        const {bio,year,interests,links}=req.body;
        if(bio) student.bio=bio;
        if(year) student.year=year;
        if(interests) student.interests=JSON.parse(interests);
        if(links) student.links=JSON.parse(links);
        if(req.files?.heroImage?.[0]){
            const result=await cloudinary.uploader.upload(req.files.heroImage[0].path,{
                folder:"eventure/profile/hero",
                resource_type:"image",
            })
            student.heroImage=result.secure_url;
        }
        if(req.files?.profilePic?.[0]){
            const result=await cloudinary.uploader.upload(req.files.profilePic[0].path,{
                folder:"eventure/profile/pic",
                resource_type:"image"
            })
            student.profilePic = result.secure_url;
        }
        await student.save();
        return res.status(200).json({
            success:true,
            message:"Profile Updated",
            student
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Profile cannot be updated"
        })
    }
}
export const fetchStudentProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const student = await studentModel.findById(userId).select("-password");
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      student,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};
export const getMyEvents=async(req,res)=>{
    try {
        const studentId=req.user.id;
        const events=await eventModel.find({registered:studentId})
        .populate("createdby","clubName logo category").sort({date:-1});
        if(events.length===0){
            return res.status(200).json({
                success:true,
                message:"You haven't registered for any events yet.",
                count:0,
                events:[]
            });
        }
        const eventIds=events.map(event=>event._id);
        const reviews=await reviewModel.find({
            student:studentId,
            event:{$in:eventIds}
        }).select("event rating comment createdAt");
        const reviewMap=new Map();
        reviews.forEach(review=>reviewMap.set(review.event.toString(),review));
        const currentTime=Date.now();
        const formattedEvents=events.map(event=>
        {
            const eventStart=new Date(event.date).getTime();
            const eventEnd=eventStart+event.duration*60*60*1000;
            const hasAttended=event.attended.some(id=>id.toString()===studentId);
            const myReview=reviewMap.get(event._id.toString())||null;
            let status;
            if(currentTime<eventStart)
                status="Upcoming";
            else if(currentTime<eventEnd)
                status="Ongoing";
            else
                status="Completed";
            const canReview=status==='Completed'&&hasAttended&&!myReview;
            const eventData=event.toObject();
            delete eventData.registered;
            delete eventData.attended;
            return{
                ...eventData,
                status,
                hasAttended,
                hasReviewed:!!myReview,
                canReview,
                myReview
            };
        }
        );
        formattedEvents.sort((a,b)=>{
            const priority={Upcoming:0,Ongoing:1,Completed:2};
            if(priority[a.status]!==priority[b.status]){
                return priority[a.status]-priority[b.status];
            }
            if(a.status==='Completed'){
                return new Date(b.date)-new Date(a.date);
            }
            return new Date(a.date)-new Date(b.date);
        });
        return res.status(200).json({
            success:true,
            message:"Student events fetched successfully!",
            count:formattedEvents.length,
            events:formattedEvents
        });
    } catch (error) {
        console.log("get my events error:",error);
        return res.status(500).json({
            success:false,
            message:'failed to fetch your events'
        });
    }
};