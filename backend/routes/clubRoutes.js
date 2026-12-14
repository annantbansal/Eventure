import express from 'express';
import { protectClub } from '../middleware/authMiddleware.js';
import { createPost, deletePost, downloadAttendeesExcel, downloadAttendeesPdf, downloadParticipantsExcel, downloadParticpantsPdf, fetchClubEvents, fetchClubProfile, fetchReadOnlyProfile, getAllClubs, getClubDashboard, getClubPostById, getClubPosts, getEventAnalytics, getPublicClubEvents, getPublicClubProfile, initialsearch, predictEventFull, updateClubProfile, updateClubTeam } from '../controllers/clubController.js';
import upload from '../middleware/multer.js';
import { generatePosterDesign } from '../controllers/posterController.js';
import { analyzeEventSentiment } from '../controllers/sentimentController.js';
const clubRouter=express.Router();
clubRouter.get('/club',protectClub,getClubDashboard);
clubRouter.get('/event/:id',protectClub,getEventAnalytics);
clubRouter.post('/event/:id/sentiment',protectClub,analyzeEventSentiment);
clubRouter.get('/event/:id/pdf',protectClub,downloadParticpantsPdf);
clubRouter.get('/event/:id/excel',protectClub,downloadParticipantsExcel);
clubRouter.get('/event/:id/attendees/pdf',protectClub,downloadAttendeesPdf);
clubRouter.get('/event/:id/attendees/excel',protectClub,downloadAttendeesExcel);
clubRouter.get('/event/:id/predict',protectClub,predictEventFull);
clubRouter.get('/search/:id',protectClub,fetchReadOnlyProfile);
clubRouter.get('/search',protectClub,initialsearch);
clubRouter.put('/profile/update',protectClub,upload.fields([
    {name:"heroImage",maxCount:1},
    {name:"logo",maxCount:1}
]),updateClubProfile);
clubRouter.get('/profile',protectClub,fetchClubProfile)
clubRouter.put('/profile/updateteam',protectClub,updateClubTeam);
clubRouter.get('/events',protectClub,fetchClubEvents);//fetch club events
clubRouter.post('/post',protectClub,upload.array("images",5),createPost);
clubRouter.get('/posts',protectClub,getClubPosts);
clubRouter.delete('/post/:id',protectClub,deletePost);
clubRouter.get('/posts/:id',getClubPostById);
clubRouter.get('/public/clubs',getAllClubs);
clubRouter.get('/public/clubs/:id',getPublicClubProfile);
clubRouter.get('/public/clubs/:id/events',getPublicClubEvents);
clubRouter.post('/generate-design',protectClub,generatePosterDesign);
export default clubRouter;