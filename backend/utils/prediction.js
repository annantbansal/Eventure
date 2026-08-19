import eventModel from "../models/eventModel.js"

export const predictEventFullness=async(eventId)=>{
    const event=await eventModel.findById(eventId);
    if(!event.seats) return {message:"No seat limit set",predictedFull:false};
    const daysPassed=(new Date()-event.createdAt)/(1000*60*60*24);
    const daysLeft=(event.date-new Date())/(1000*60*60*24);
    const regRatePerDay=event.registered.length/Math.max(daysPassed,1);
    const expectedFutureReg=regRatePerDay*daysLeft;
    const predictedTotal=event.registered.length+expectedFutureReg;
    return{
        currentFill:((event.registered.length/event.seats)*100).toFixed(1),
        predictedFill:((predictedTotal/event.seats)*100).toFixed(1),
        predictedFull:predictedTotal>=event.seats,
    };
};