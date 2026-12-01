import express from 'express';
import { protectStudent } from '../middleware/authMiddleware.js';
import { submitEventReview } from '../controllers/reviewController.js';
const reviewRouter=express.Router();
reviewRouter.post('/:eventId',protectStudent,submitEventReview);
export default reviewRouter;