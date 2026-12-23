import eventModel from "../models/eventModel.js";
import { cloudinary } from "../config/cloudinary.js";
import QRCode from 'qrcode';
import studentModel from '../models/studentModel.js';
import { transporter } from "../config/mail.js";
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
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

        const qrBuffer = await QRCode.toBuffer(qrData, {
            width: 450,
            margin: 4,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#1E1B4B',
                light: '#FFFFFF'
            }
        });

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


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Logo stored at backend/assets/logo.png
const EVENTURE_LOGO = path.resolve(
    __dirname,
    '../assets/logo.png'
);

// Fetch Cloudinary images safely.
// If an image is unavailable, the ticket can still be generated.
const fetchTicketImage = async (imageUrl) => {
    try {
        if (!imageUrl || !imageUrl.startsWith('https://')) {
            return null;
        }

        const response = await fetch(imageUrl, {
            signal: AbortSignal.timeout(7000)
        });

        if (!response.ok) return null;

        const contentType = response.headers.get('content-type') || '';

        if (!contentType.startsWith('image/')) return null;

        const arrayBuffer = await response.arrayBuffer();

        // Avoid unexpectedly large image downloads.
        if (arrayBuffer.byteLength > 5 * 1024 * 1024) {
            return null;
        }

        return Buffer.from(arrayBuffer);

    } catch (error) {
        console.error('Ticket Image Fetch Error:', error.message);
        return null;
    }
};

// Format event date in Indian timezone.
const formatTicketDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata'
    });
};

// Draw a small information block.
const drawTicketInfo = (doc, label, value, x, y, width = 155) => {
    doc.font('Helvetica')
        .fontSize(8)
        .fillColor('#64748B')
        .text(label.toUpperCase(), x, y, {
            width,
            lineBreak: false
        });

    doc.font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#1E293B')
        .text(String(value || 'Not specified'), x, y + 14, {
            width,
            height: 30,
            ellipsis: true
        });
};


export const downloadQRTicket = async (req, res) => {
    try {
        const { eventId } = req.params;
        const userId = req.user.id;

        // 1. Fetch event and organizer details
        const event = await eventModel
            .findById(eventId)
            .populate('createdby');

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }

        // 2. Verify student registration
        const isRegistered = event.registered.some(
            id => id.toString() === userId.toString()
        );

        if (!isRegistered) {
            return res.status(403).json({
                success: false,
                message: 'You are not registered for this event'
            });
        }

        // 3. Check event expiry
        const eventStart = new Date(event.date).getTime();
        const eventEnd = eventStart + event.duration * 60 * 60 * 1000;

        if (Date.now() >= eventEnd) {
            return res.status(400).json({
                success: false,
                message: 'Event has already ended'
            });
        }

        // 4. Fetch student details
        const student = await studentModel.findById(userId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // 5. Generate the SAME JWT payload used by the QR scanner
        if (!process.env.QR_SECRET) {
            throw new Error('QR_SECRET is not configured');
        }

        const expiry = Math.floor(
            (eventEnd - Date.now()) / 1000
        );

        const qrData = jwt.sign(
            { eventId, userId },
            process.env.QR_SECRET,
            { expiresIn: expiry }
        );

        const qrBuffer = await QRCode.toBuffer(qrData, {
            width: 450,
            margin: 4,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#1E1B4B',
                light: '#FFFFFF'
            }
        });

        // 6. Fetch event poster and club logo.
        // Both are optional; PDF generation continues if either fails.
        const [heroBuffer, clubLogoBuffer] = await Promise.all([
            fetchTicketImage(event.heroimage),
            fetchTicketImage(event.createdby?.logo)
        ]);

        // 7. Create PDF
        const doc = new PDFDocument({
            size: [420, 740],
            margins: {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            },
            autoFirstPage: true,
            compress: true
        });

        const chunks = [];

        const pdfBufferPromise = new Promise((resolve, reject) => {
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);
        });

        // Background
        doc.rect(0, 0, 420, 740)
            .fill('#F8FAFC');

        // Main white ticket surface
        doc.roundedRect(15, 15, 390, 710, 18)
            .fillAndStroke('#FFFFFF', '#E2E8F0');

        // Header
        doc.roundedRect(15, 15, 390, 80, 18)
            .fill('#FFFFFF');

        if (fs.existsSync(EVENTURE_LOGO)) {
            doc.image(EVENTURE_LOGO, 32, 35, {
                fit: [160, 40],
                align: 'left',
                valign: 'center'
            });
        } else {
            doc.font('Helvetica-Bold')
                .fontSize(25)
                .fillColor('#312E81')
                .text('Eventure', 32, 38);
        }

        // Confirmed badge
        doc.roundedRect(290, 39, 94, 27, 13)
            .fill('#ECFDF5');

        doc.font('Helvetica-Bold')
            .fontSize(9)
            .fillColor('#047857')
            .text('CONFIRMED', 300, 48, {
                width: 80,
                align: 'center'
            });


        // Indigo-to-purple gradient banner
        const gradient = doc.linearGradient(15, 95, 405, 195);

        gradient
            .stop(0, '#6366F1')
            .stop(1, '#9333EA');

        doc.rect(15, 95, 390, 105)
            .fill(gradient);

        doc.font('Helvetica-Bold')
            .fontSize(9)
            .fillColor('#E0E7FF')
            .text('YOUR EVENT PASS', 32, 112);

        doc.font('Helvetica-Bold')
            .fontSize(21)
            .fillColor('#FFFFFF')
            .text(event.title || 'Event', 32, 132, {
                width: 350,
                height: 52,
                ellipsis: true
            });

        doc.font('Helvetica')
            .fontSize(10)
            .fillColor('#F3E8FF')
            .text(
                event.createdby?.clubName || 'Eventure Club',
                32,
                179,
                { width: 340, ellipsis: true }
            );

        // Event poster
        if (heroBuffer) {
            doc.image(heroBuffer, 32, 215, {
                fit: [356, 125],
                align: 'center',
                valign: 'center'
            });
        } else {
            doc.roundedRect(32, 215, 356, 125, 10)
                .fill('#EEF2FF');

            doc.font('Helvetica-Bold')
                .fontSize(16)
                .fillColor('#6366F1')
                .text('EVENTURE', 32, 268, {
                    width: 356,
                    align: 'center'
                });
        }

        // Attendee details
        doc.font('Helvetica')
            .fontSize(8)
            .fillColor('#64748B')
            .text('TICKET HOLDER', 32, 357);

        doc.font('Helvetica-Bold')
            .fontSize(17)
            .fillColor('#1E293B')
            .text(student.name || 'Student', 32, 372, {
                width: 250,
                ellipsis: true
            });

        doc.font('Helvetica')
            .fontSize(9)
            .fillColor('#64748B')
            .text(
                `Roll No: ${student.rollno || 'N/A'}`,
                32,
                396
            );

        // Optional club logo
        if (clubLogoBuffer) {
            doc.image(clubLogoBuffer, 330, 360, {
                fit: [55, 55],
                align: 'center',
                valign: 'center'
            });
        }

        // Divider
        doc.moveTo(32, 420)
            .lineTo(388, 420)
            .lineWidth(1)
            .strokeColor('#E2E8F0')
            .stroke();

        // Event information
        drawTicketInfo(
            doc,
            'Event Date',
            formatTicketDate(event.date),
            32,
            438,
            180
        );

        drawTicketInfo(
            doc,
            'Timings',
            event.timings || `${event.duration} hours`,
            220,
            438,
            168
        );

        drawTicketInfo(
            doc,
            'Venue',
            event.location || 'Not specified',
            32,
            487,
            180
        );

        drawTicketInfo(
            doc,
            'Mode',
            event.mode || 'Not specified',
            220,
            487,
            168
        );

        // QR section background
        doc.roundedRect(32, 535, 356, 150, 12)
            .fill('#F8FAFC')
            .stroke('#E2E8F0');

        doc.font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#312E81')
            .text('SCAN FOR EVENT ENTRY', 32, 547, {
                width: 356,
                align: 'center'
            });

        // QR code
        doc.image(qrBuffer, 155, 562, {
            width: 110,
            height: 110
        });

        // Footer note
        doc.font('Helvetica')
            .fontSize(8)
            .fillColor('#64748B')
            .text(
                'Please present this QR code at the event entrance.',
                32,
                695,
                {
                    width: 356,
                    align: 'center'
                }
            );

        // Finish PDF
        doc.end();

        const pdfBuffer = await pdfBufferPromise;

        // 8. Send PDF as attachment
        const safeTitle = (event.title || 'event')
            .replace(/[^a-z0-9]/gi, '-')
            .toLowerCase();

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition':
                `attachment; filename="${safeTitle}-eventure-ticket.pdf"`,
            'Content-Length': pdfBuffer.length,
            'Cache-Control': 'no-store'
        });

        return res.status(200).send(pdfBuffer);

    } catch (error) {
        console.error('Download Eventure Ticket Error:', error);

        if (res.headersSent) {
            return res.end();
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to generate your event ticket'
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
        if(event.createdby.toString()!==req.user.id.toString()){
            return res.status(403).json({
                success:false,
                message:"You are not authorised to mark attendence for this event!"
            });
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
        const qrBuffer=await QRCode.toBuffer(qrData, {
            width: 450,
            margin: 4,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#1E1B4B',
                light: '#FFFFFF'
            }
        });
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