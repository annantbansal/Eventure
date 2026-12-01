import express from 'express';
import { clubSignup, fetchStudentProfile, fetchuser, login, studentSignup, updateProfile } from '../controllers/authController.js';
import {protectStudent} from '../middleware/authMiddleware.js';
import upload from '../middleware/multer.js';
const authRouter=express.Router();
authRouter.post('/signup/student',studentSignup);
authRouter.post('/signup/club',clubSignup);
authRouter.post('/login',login);
authRouter.get('/fetch',fetchuser);

authRouter.put('/profileupdate',protectStudent,upload.fields([
    { name: "heroImage", maxCount: 1 },
    { name: "profilePic", maxCount: 1 },
  ]),updateProfile);
  authRouter.get('/fetch/profile',protectStudent,fetchStudentProfile);
export default authRouter;