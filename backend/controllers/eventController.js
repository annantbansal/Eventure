import eventModel from "../models/eventModel.js";
import { cloudinary } from "../config/cloudinary.js";
import QRCode from 'qrcode';
import studentModel from '../models/studentModel.js';
import { transporter } from "../config/mail.js";
import jwt from 'jsonwebtoken';
export const createEvent=async(req,res)=>{
    try {
        const {title,date,duration,location,mode,about,speakers,benefits,partners,timings,seats,eligibility}=req.body;
        if(!req.files?.heroimage||req.files.heroimage.length==0){
            return res.status(401).json({
                success:false,
                message:'hero image is required'
            })
        }
        const heroresult=await cloudinary.uploader.upload(req.files.heroimage[0].path,{
            resource_type:'image',
            folder:'eventure/hero'
        });
        const heroimage=heroresult.secure_url;
        let speakerdata=[];
        if(speakers&&req.files?.speakers){
            const parsedSpeakers=JSON.parse(speakers);
            speakerdata=await Promise.all(parsedSpeakers.map(async(speaker,index)=>{
                const file=req.files.speakers[index];
                const result=await cloudinary.uploader.upload(file.path,{
                    resource_type:"image",
                    folder:"eventure/speakers",
                });
                return {
                    name:speaker.name,
                    profilepic:result.secure_url,
                    linkedin:speaker.linkedin,
                    tags:speaker.tags||[],
                };
            }))
        }
        let partnerdata=[];
        if(partners && req.files?.partners){
            const parsedPartners=JSON.parse(partners);
            partnerdata=await Promise.all(parsedPartners.map(async(partner,index)=>{
                const file=req.files.partners[index];
                const result=await cloudinary.uploader.upload(file.path,{
                    resource_type:'image',
                    folder:'eventure/partners'
                });
                return {
                    name:partner.name,
                    logo:result.secure_url,
                };
            }))
        }
        if(!seats) seats=null;
        if(!eligibility) eligibility=['all'];
        const event=new eventModel({
            title,
            heroimage,
            date:new Date(date),
            duration,
            location,
            mode,
            about,
            speakers:speakerdata,
            benefits:Array.isArray(benefits) ? benefits : benefits ? JSON.parse(benefits) : [],
            partners:partnerdata,
            timings,
            seats,
            eligibility: Array.isArray(eligibility) ? eligibility : eligibility ? JSON.parse(eligibility) : ['all'],
            createdby:req.user.id,
        });
        await event.save();
        return res.status(200).json({
            success:true,
            message:'Event Created'
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'SOMETHING WENT WRONG'
        })
    }
}
export const getUpcomingEvents=async(req,res)=>{
    try {
        const today=new Date();
        const events=await eventModel.find({date:{$gte:today}}).sort({date:1});
        return res.status(200).json({
            success:true,
            message:'Upcoming events fetched',
            count:events.length,
            events
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'something went wrong'
        })
    }
}

export const registerForEvent = async (req, res) => {
    console.log("========== REGISTER EVENT API HIT ==========");
    console.log("Event ID:", req.params.eventId);
    console.log("User:", req.user);
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        const event = await eventModel.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'No such event found'
            });
        }

        // Check whether student is already registered
        const alreadyRegistered = event.registered.some(
            id => id.toString() === userId.toString()
        );

        if (alreadyRegistered) {
            return res.status(400).json({
                success: false,
                message: 'Already Registered'
            });
        }

        // Check seat availability
        if (event.seats && event.registered.length >= event.seats) {
            return res.status(400).json({
                success: false,
                message: 'Seats Full'
            });
        }

        const student = await studentModel.findById(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const eventStart = new Date(event.date).getTime();
        const eventEnd = eventStart + event.duration * 60 * 60 * 1000;

        if (Date.now() >= eventEnd) {
            return res.status(400).json({
                success: false,
                message: 'This event has already ended'
            });
        }

        // Generate QR ticket
        const expiry = Math.floor((eventEnd - Date.now()) / 1000);

        const qrData = jwt.sign(
            { eventId, userId },
            process.env.QR_SECRET,
            { expiresIn: expiry }
        );

        const qrBuffer = await QRCode.toBuffer(qrData);

        // Register student FIRST
        event.registered.push(userId);
        await event.save();

        // Prepare email
        const mailOptions = {
            from: `"Eventure" <${process.env.GMAIL_USER}>`,
            to: student.email,
            subject: `Registration Confirmed: ${event.title}`,
            html: `
                <div style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px;">
                    <div style="max-width: 600px; margin: auto; background: white; border-radius: 10px; overflow: hidden;">
                        <div style="background: linear-gradient(to right, #4f46e5, #9333ea); padding: 15px 30px; color: white;">
                            <h1 style="margin: 0;">🎟️ Eventure</h1>
                        </div>
                        <div style="padding: 25px 30px;">
                            <h2 style="color: #333;">Hello ${student.name},</h2>
                            <p>You’ve successfully registered for <strong>${event.title}</strong>.</p>
                            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                            <p><strong>Location:</strong> ${event.location}</p>
                            <p style="margin-top: 20px;">Show this QR code at the entry gate:</p>
                            <div style="text-align: center; margin-top: 10px;">
                                <img src="cid:qrcode" alt="QR Code" style="width: 150px; height: 150px;" />
                            </div>
                            <p style="color: gray; font-size: 0.9rem; margin-top: 20px;">
                                Please keep this email safe as your entry ticket.
                            </p>
                        </div>
                        <div style="background: #f3f4f6; text-align: center; padding: 10px;">
                            <p style="margin: 0; color: #777;">© ${new Date().getFullYear()} Eventure</p>
                        </div>
                    </div>
                </div>
            `,
            attachments: [
                {
                    filename: 'qrcode.png',
                    content: qrBuffer,
                    cid: 'qrcode'
                }
            ]
        };

        // Email is optional: do not fail registration if SMTP fails
        let emailSent = false;

        let timeoutId;

        try {
            await Promise.race([
                transporter.sendMail(mailOptions),
                new Promise((_, reject) => {
                    timeoutId = setTimeout(
                        () => reject(new Error('Email sending timed out')),
                        5000
                    );
                })
            ]);

            emailSent = true;
        } catch (emailError) {
            console.error('Registration Email Error:', emailError.message);
        } finally {
            clearTimeout(timeoutId);
        }

        return res.status(200).json({
            success: true,
            emailSent,
            message: emailSent
                ? 'Successfully registered! QR ticket sent to your email.'
                : 'Registration successful! You can download your QR ticket from My Bookings.'
        });

    } catch (error) {
        console.error("REGISTER EVENT ERROR:", error);

    return res.status(500).json({
        success: false,
        message: error.message || "Unable to complete registration"
    });
    }
};


export const downloadQRTicket = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        const event = await eventModel.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // Verify that the student is registered
        const isRegistered = event.registered.some(
            id => id.toString() === userId.toString()
        );

        if (!isRegistered) {
            return res.status(403).json({
                success: false,
                message: 'You are not registered for this event'
            });
        }

        // Check event expiry
        const eventStart = new Date(event.date).getTime();
        const eventEnd = eventStart + event.duration * 60 * 60 * 1000;

        if (Date.now() >= eventEnd) {
            return res.status(400).json({
                success: false,
                message: 'Event has already ended'
            });
        }

        // Generate a fresh QR token
        const expiry = Math.floor((eventEnd - Date.now()) / 1000);

        const qrData = jwt.sign(
            { eventId, userId },
            process.env.QR_SECRET,
            { expiresIn: expiry }
        );

        const qrBuffer = await QRCode.toBuffer(qrData);

        // Return QR image as a downloadable PNG
        res.set({
            'Content-Type': 'image/png',
            'Content-Disposition': `attachment; filename="event-${eventId}-ticket.png"`,
            'Cache-Control': 'no-store'
        });

        return res.send(qrBuffer);

    } catch (error) {
        console.error('Download QR Ticket Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to download QR ticket'
        });
    }
};

export const qrscanMarkAttendence=async(req,res)=>{
    try {
        const {token}=req.body;
        if(!token){
            return res.status(400).json({
                success:false,
                message:"QR token unavailable"
            })
        }
        let decoded;
        try {
            decoded=jwt.verify(token,process.env.QR_SECRET);
        } catch (error) {
            return res.status(401).json({
                success:false,
                message:"invalid or expired qr"
            })
        }
        const {eventId,userId}=decoded;
        const event=await eventModel.findById(eventId);
        if(!event){
            return res.status(404).json({
                success:false,
                message:"event not found"
            })
        }
        if(new Date(event.date).getTime()>Date.now()){
            return res.status(403).json({
                success:false,
                message:"Event hasn't started yet"
            })
        }
        const isRegistered = event.registered.some(id => id.toString() === userId.toString());
        if(!isRegistered){
            return res.status(401).json({
                success:false,
                message:"user not registered"
            })
        }
        const alreadyAttended = event.attended?.some(id => id.toString() === userId.toString());
        if(alreadyAttended){
            return res.status(200).json({
                success:false,
                message:"attendence already marked"
            })
        }
        event.attended.push(userId);
        await event.save();
        return res.status(200).json({
            success:true,
            message:"Attendence marked successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Something went wrong"
        })
    }
}
export const getEventById=async(req,res)=>{
    try {
        const {id}=req.params;
        const event=await eventModel.findById(id);
        if(!event){
            return res.status(404).json({
                success:false,
                message:'Event Not Found'
            })
        }
        return res.status(200).json({
            success:true,
            event,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while fetching event details'
        })
    }
};
export const getEventsByClub=async(req,res)=>{
    try {
        const id=req.user.id;
        const events=await eventModel.find({createdby:id}).sort({date:1});
        if(!events){
            return res.status(404).json({
                success:false,
                message:'No events created by club'
            })
        }
        return res.status(200).json({
            success:true,
            events
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'something went wrong'
        })
    }
};
export const resendQRTicket=async(req,res)=>{
    try {
        const {eventId}=req.params;
        const userId=req.user.id;
        const event=await eventModel.findById(eventId);
        if(!event){
            return res.status(404).json({
                success:false,
                message:"Event not found"
            });
        }
        const isRegistered=event.registered.some(id=>id.toString()===userId.toString());
        if(!isRegistered){
            return res.status(403).json({
                success:false,
                message:"You are not registered for this event"
            });
        }
        const eventStart=new Date(event.date).getTime();
        const eventEnd=eventStart+event.duration*60*60*1000;
        if(Date.now()>=eventEnd){
            return res.status(400).json({
                success:false,
                message:"Event has already ended"
            });
        }
        const student=await studentModel.findById(userId);
        if(!student){
            return res.status(404).json({
                success:false,
                message:"Student not found"
            });
        }
        const expiry=Math.floor((eventEnd-Date.now())/1000);
        const qrData=jwt.sign({eventId,userId},process.env.QR_SECRET,{expiresIn:expiry});
        const qrBuffer=await QRCode.toBuffer(qrData);
        const mailOptions={
            from:`"Eventure" <${process.env.GMAIL_USER}>`,
            to:student.email,
            subject:`Registration Confirmed: ${event.title}`,
            html:`
            <div style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background: white; border-radius: 10px; overflow: hidden;">
            <div style="background: linear-gradient(to right, #4f46e5, #9333ea); padding: 15px 30px; color: white;">
              <h1 style="margin: 0;">🎟️ Eventure</h1>
            </div>
            <div style="padding: 25px 30px;">
              <h2 style="color: #333;">Hello ${student.name},</h2>
              <p>You’ve successfully registered for <strong>${event.title}</strong>.</p>
              <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
              <p><strong>Location:</strong> ${event.location}</p>
              <p style="margin-top: 20px;">Show this QR code at the entry gate:</p>
              <div style="text-align: center; margin-top: 10px;">
                <img src="cid:qrcode" alt="QR Code" style="width: 150px; height: 150px;" />
              </div>
              <p style="color: gray; font-size: 0.9rem; margin-top: 20px;">
                Please keep this email safe as your entry ticket.
              </p>
            </div>
            <div style="background: #f3f4f6; text-align: center; padding: 10px;">
              <p style="margin: 0; color: #777;">© ${new Date().getFullYear()} Eventure</p>
            </div>
          </div>
        </div>
            `,
            attachments:[
                {
                    filename:'qrcode.png',
                    content:qrBuffer,
                    cid:'qrcode'
                }
            ]
        };
        await transporter.sendMail(mailOptions);
        return res.status(200).json({
            success:true,
            message:"Ticket resent successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Unable to resend ticket"
        });
    }
};
export const cancelEventRegistration=async(req,res)=>{
    try {
        const {eventId}=req.params;
        const userId=req.user.id;
        const event=await eventModel.findById(eventId);
        if(!event){
            return res.status(404).json({
                success:false,
                message:"Event not found"
            });
        }
        const isRegistered=event.registered.some(id=>id.toString()===userId.toString());
        if(!isRegistered){
            return res.status(400).json({
                success:false,
                message:"You are not registered for this event"
            });
        }
        const eventStart=new Date(event.date).getTime();
        if(Date.now()>eventStart){
            return res.status(400).json({
                success:false,
                message:'Booking cannot be cancelled after event has start'
            });
        }
        const hasAttended=event.attended?.some(id=>id.toString()===userId.toString());
        if(hasAttended){
            return res.status(400).json({
                success:false,
                message:"Attendence already marked"
            });
        }
        event.registered=event.registered.filter(id=>id.toString()!==userId.toString());
        await event.save();
        return res.status(200).json({
            success:true,
            message:"Booking cancelled sucessfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:"Unable to cancel booking"
        });
    }
}