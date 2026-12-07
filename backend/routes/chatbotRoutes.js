import express from 'express';
import protectChatbot from '../middleware/chatbotAuth.js';
import { chatbotMessage } from '../controllers/chatbotController.js';
const chatbotRouter = express.Router();

chatbotRouter.post("/message", protectChatbot, chatbotMessage);

export default chatbotRouter;