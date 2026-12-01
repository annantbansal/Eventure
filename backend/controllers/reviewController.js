import mongoose from "mongoose";
import eventModel from "../models/eventModel.js";
import reviewModel from "../models/reviewModel.js";
export const submitEventReview=async(req,res)=>{
    try {
        const {eventId}=req.params;
        const studentId=req.user.id;
        const {rating,comment}=req.body;
        //validate event id
        if(!mongoose.isValidObjectId(eventId)){
            return res.status(400).json({
                success:false,
                message:"Invalid Event ID"
            });
        };
        //valid review input
        if(!Number.isInteger(Number(rating))||Number(rating)<1||Number(rating)>5){
            return res.status(400).json({
                success:false,
                message:"Rating must be between 1 and 5"
            });
        };
        if(typeof comment!=='string'||comment.trim().length<5||comment.trim().length>1000){
            return res.status(400).json({
                success:false,
                message:"Comment must contain 5 to 1000 characters"
            });
        }
        const event=await eventModel.findById(eventId);
        if(!event){
            return res.status(404).json({
                sucess:false,
                message:"Event not found"
            });
        }
        const eventStart=new Date(event.date).getTime();
        const eventEnd=eventStart+event.duration*60*60*1000;
        if(Date.now()<eventEnd){
            return res.status(400).json({
                success:false,
                message:"You can review only after it is ended."
            });
        }
        const hasAttended=event.attended.some(id=>id.toString()===studentId);
        if(!hasAttended){
            return res.status(403).json({
                sucess:false,
                message:"Only students who attended this event can submit a review"
            });
        }
        const existingReview=await reviewModel.findOne({
            event:eventId,student:studentId
        });
        if(existingReview){
            return res.status(409).json({
                success:false,
                message:"You have already reviewed this event"
            })
        }
        const review=await reviewModel.create({
            event:eventId,
            student:studentId,
            club:event.createdby,
            rating:Number(rating),
            comment:comment.trim()
        });
        return res.status(200).json({
            success:true,
            message:"Review submitted successfully",
            review
        });
    } catch (error) {
        console.log(error);
        if(error.code===11000){
            return res.status(409).json({
                sucess:false,
                message:"you have already reviewd this event"
            });
        }
        return res.satus(500).json({
            success:false,
            message:"Something went wrong while submitting review"
        });
    }
};