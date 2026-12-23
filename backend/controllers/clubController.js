import { cloudinary } from "../config/cloudinary.js";
import clubModel from "../models/clubModel.js";
import eventModel from "../models/eventModel.js";
import postModel from "../models/postModel.js";
import studentModel from "../models/studentModel.js";
import { generateEventExcel } from "../utils/excelGenerator.js";
import { generateEventPdf } from "../utils/pdfGenerator.js";
import { predictEventFullness } from "../utils/prediction.js";

export const getClubDashboard=async(req,res)=>{
    try {
        const clubId=req.user.id;
        const events=await eventModel.find({createdby:clubId}).populate("registered");
        const totalEvents=events.length;
        const totalRegistrations=events.reduce((sum,e)=>sum+e.registered.length,0);
        const upcomingEvents=events.filter((e)=>new Date(e.date)>new Date());
        const fillRates=events.filter((e)=>e.seats).map((e)=>(e.registered.length/e.seats)*100);
        const avgFillRates=fillRates.length?(fillRates.reduce((sum,e)=>sum+e,0)/fillRates.length).toFixed(1):0;
        return res.status(200).json({
            success:true,
            totalEvents,
            totalRegistrations,
            upcomingEvents,
            avgFillRates,
            events
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Something Went wrong While Fetching Data"
        })
    }
};
export const getEventAnalytics = async (req, res) => {
  try {
    const { id } = req.params;

    // Ensure the event belongs to the logged-in club
    const event = await eventModel.findOne({
      _id: id,
      createdby: req.user.id,
    })
    .populate({
      path: "registered",
      select: "name rollno branch year email",
    })
    .populate({
      path: "attended",
      select: "name rollno branch year email",
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or unauthorized",
      });
    }

    const participants = event.registered || [];
    const attendees = event.attended || [];

    const branchSplit = {};
    const yearSplit = {};

    participants.forEach((student) => {
      const branch = student.branch || "Unknown";
      const year = student.year || "Unknown";

      branchSplit[branch] = (branchSplit[branch] || 0) + 1;
      yearSplit[year] = (yearSplit[year] || 0) + 1;
    });

    const totalParticipants = participants.length;
    const totalAttendees = attendees.length;

    const seatFilledPercent =
      event.seats != null && event.seats > 0
        ? Number(
            ((totalParticipants / event.seats) * 100).toFixed(1)
          )
        : null;

    const attendanceRate =
      totalParticipants > 0
        ? Number(
            ((totalAttendees / totalParticipants) * 100).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,

      eventTitle: event.title,
      date: event.date,
      seats: event.seats,

      totalParticipants,
      totalAttendees,
      attendanceRate,
      seatFilledPercent,

      branchSplit,
      yearSplit,

      participants,
      attendees,

      // Backward compatibility with the old frontend
      students: participants,
    });

  } catch (error) {
    console.log("Event Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch event analytics",
    });
  }
};

const downloadEventList = async (req, res, format, listType) => {
  try {
    const { id } = req.params;

    // Verify event ownership before generating the file
    const event = await eventModel.findOne({
      _id: id,
      createdby: req.user.id,
    }).select("_id title");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or unauthorized",
      });
    }

    const fileName = `${event.title
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase()}_${listType}`;

    if (format === "pdf") {
      const buffer = await generateEventPdf(id, listType);

      res.setHeader("Content-Type", "application/pdf");

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileName}.pdf"`
      );

      return res.send(buffer);
    }

    if (format === "excel") {
      const buffer = await generateEventExcel(id, listType);

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileName}.xlsx"`
      );

      return res.send(Buffer.from(buffer));
    }

  } catch (error) {
    console.log("Event List Download Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate download",
    });
  }
};

export const downloadParticpantsPdf = (req, res) => {
  return downloadEventList(req, res, "pdf", "participants");
};

export const downloadParticipantsExcel = (req, res) => {
  return downloadEventList(req, res, "excel", "participants");
};

export const downloadAttendeesPdf = (req, res) => {
  return downloadEventList(req, res, "pdf", "attendees");
};

export const downloadAttendeesExcel = (req, res) => {
  return downloadEventList(req, res, "excel", "attendees");
};

export const predictEventFull = async (req, res) => {
  try {
    const result = await predictEventFullness(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      prediction: result,
    });

  } catch (error) {
    console.log("Event Prediction Error:", error);

    const status = error.message === "Event not found" ? 404 : 500;

    return res.status(status).json({
      success: false,
      message: error.message || "Prediction cannot be made",
    });
  }
};

export const initialsearch=async(req,res)=>{
    try {
        const {name,rollno,branch,year,email,phone,page=1,limit=12}=req.query;
        const filters={};
        if(name) filters.name={$regex:name,$options:"i"};
        if(rollno) filters.rollno={$regex:rollno,$options:"i"};
        if(branch) filters.branch=branch;
        if(year) filters.year=year;
        if(email) filters.email={$regex:email,$options:"i"};
        if(phone) filters.phone={$regex:phone,$options:"i"};
        const students=await studentModel.find(filters)
        .select("name rollno branch year profilePic heroImage")
        .skip((page-1)*12)
        .limit(Number(limit))
        .sort({createdAt:-1});
        const total=await studentModel.countDocuments(filters);
        return res.status(200).json({
            success:true,
            students,
            total
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something Went Wrong!'
        })
    }
};
export const fetchReadOnlyProfile=async(req,res)=>{
    try {
        const student=await studentModel.findById(req.params.id).select('-password');
        if(!student) return res.status(404).json({
            success:false,
            message:"User not found!"
        })
        return res.status(200).json({
            success:true,
            student
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Something went Wrong!"
        })
    }
};
export const updateClubProfile=async(req,res)=>{
    try {
        const clubId=req.user.id;
        const club=await clubModel.findById(clubId);
        if(!club){
            return res.status(404).json({
                success:false,
                message:'Club NOT FOUND'
            });
        }
        const {description,category,links,phone}=req.body;
        if(description) club.description=description;
        if(category) club.category=category;
        if(phone) club.phone=phone;
        if(links) club.links=JSON.parse(links);
        if(req.files?.heroImage?.[0]){
            const upload=await cloudinary.uploader.upload(req.files.heroImage[0].path,{folder:"eventure/clubs/hero",});
            club.heroImage=upload.secure_url;
        }
        if (req.files?.logo?.[0]) {
        const upload = await cloudinary.uploader.upload(req.files.logo[0].path, {
        folder: "eventure/clubs/logo",
        });
        club.logo = upload.secure_url;
        }
        await club.save();
        return res.status(200).json({
            success:true,
            message:"club profile updated",
            club
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"unable to update profile"
        });
    }
}
export const fetchClubProfile=async(req,res)=>{
    try {
        const clubId=req.user.id;
        const club=await clubModel.findById(clubId).select("-password");
        if(!club){
            return res.status(404).json({
                success:false,
                message:"club not found"
            })
        }
        return res.status(200).json({
            success:true,
            message:"club profile fetched",
            club
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"club profile cannot be fetched"
        });
    }
}

export const updateClubTeam = async (req, res) => {
    try {
        const clubId = req.user.id;
        const { coreTeam, members } = req.body;

        // Validate arrays
        if (!Array.isArray(coreTeam) || !Array.isArray(members)) {
            return res.status(400).json({
                success: false,
                message: "Invalid core team or members data"
            });
        }

        // Validate core team
        for (const person of coreTeam) {
            if (
                typeof person.name !== "string" || !person.name.trim() ||
                typeof person.designation !== "string" || !person.designation.trim() ||
                typeof person.email !== "string" || !person.email.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Core team name, designation and email are required"
                });
            }
        }

        // Validate normal members
        for (const member of members) {
            if (
                typeof member.name !== "string" || !member.name.trim() ||
                typeof member.email !== "string" || !member.email.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Every member must have a name and email"
                });
            }
        }

        const club = await clubModel.findById(clubId);

        if (!club) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
            });
        }

        // Update core team
        club.coreTeam = coreTeam.map(person => ({
            name: person.name.trim(),
            designation: person.designation.trim(),
            email: person.email.trim().toLowerCase(),
            profileLink: person.profileLink?.trim() || ""
        }));

        // Update normal members
        club.members = members.map(member => ({
            name: member.name.trim(),
            email: member.email.trim().toLowerCase()
        }));

        await club.save();

        return res.status(200).json({
            success: true,
            message: "Team and members updated successfully",
            coreTeam: club.coreTeam,
            members: club.members
        });

    } catch (error) {
        console.error("Update Club Team Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update team and members"
        });
    }
};

export const fetchClubEvents=async(req,res)=>{
    try {
        const clubId=req.user.id;
        const events=await eventModel.find({createdby:clubId}).sort({createdAt:-1});
        return res.status(200).json({
            success:true,
            message:"events fetched",
            events
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:true,
            message:"something went wrong"
        });
    }
}
export const createPost=async(req,res)=>{
    try {
        const {caption}=req.body;
        const images=[];
        if(req.files&&req.files.length>0){
            for(const file of req.files){
                const upload=await cloudinary.uploader.upload(file.path,{folder:"eventure/posts"});
                images.push({url:upload.secure_url,public_id:upload.public_id});
            }
        }
        if(!caption.trim()&&images.length===0){
            return res.status(400).json({
                success:false,
                message:"Post must contain caption or atleast 1 image"
            })
        }
        const post=await postModel.create({
            club:req.user.id,
            caption,
            images
        });
        return res.status(201).json({
            success:true,
            message:"Post Created",
            post,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Something went wrong!"
        });
    }
}
export const getClubPosts=async(req,res)=>{
    try {
        const posts=await postModel.find({club:req.user.id}).sort({createdAt:-1});
        return res.status(200).json({
            success:true,
            posts
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Unable to fetch posts"
        })
    }
}
export const deletePost=async(req,res)=>{
    try {
        const{id}=req.params;
        const post=await postModel.findById(id);
        if(!post){
            return res.status(404).json({
                success:false,
                message:"post not found"
            })
        }
        if(post.club.toString()!=req.user.id){
            return res.status(400).json({
                success:false,
                message:"Unauthorised"
            }
            )
        }
        for(const image of post.images){
            if(image.public_id){
                await cloudinary.uploader.destroy(image.public_id);
            }
        }
        await post.deleteOne();
        return res.status(200).json({
            success:true,
            message:"post deleted!"
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"unable to delete post"
        })
    }
}
export const getClubPostById=async(req,res)=>{
    try {
        const {id}=req.params;
        const posts=await postModel.find({club:id}).sort({createdAt:-1});
        return res.status(200).json({
            success:true,
            posts
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"unable to fetch posts"
        })
    }
}
export const getAllClubs = async (req, res) => {
    try {
        const clubs = await clubModel.find({})
            .select("clubName description category logo heroImage")
            .sort({ clubName: 1 });

        return res.status(200).json({
            success: true,
            clubs
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch clubs"
        });
    }
};
export const getPublicClubProfile = async (req, res) => {
    try {
        const club = await clubModel.findById(req.params.id)
            .select("-password");

        if (!club) {
            return res.status(404).json({
                success: false,
                message: "Club not found"
            });
        }

        return res.status(200).json({
            success: true,
            club
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch club profile"
        });
    }
};
export const getPublicClubEvents = async (req, res) => {
    try {
        const { id } = req.params;

        const events = await eventModel.find({ createdby: id })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            events
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch club events"
        });
    }
};