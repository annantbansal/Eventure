import express from 'express';
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongoDB.js';
import {connectCloudinary} from './config/cloudinary.js';
import authRouter from './routes/authRoutes.js';
import eventRouter from './routes/eventRoutes.js';
import clubRouter from './routes/clubRoutes.js';
import reviewRouter from './routes/reviewRoutes.js';
import chatbotRouter from './routes/chatbotRoutes.js';
const app=express()
const port=process.env.PORT||4000;
connectDB();
connectCloudinary();

app.use(express.json())
app.use(cors())
app.use('/api/auth',authRouter);
app.use('/api/event',eventRouter);
app.use('/api/dashboard',clubRouter);
app.use('/api/review',reviewRouter);
app.use('/api/chatbot', chatbotRouter);
app.get('/',(req,res)=>{
    res.send('API WORKING');
})

app.listen(port, '0.0.0.0', () => {
    console.log('server started on port:' + port);
});