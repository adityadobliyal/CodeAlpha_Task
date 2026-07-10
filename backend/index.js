import express from 'express'
import dotenv from 'dotenv'
import { connectDb } from "./database/db.js"
import cloudinary from "cloudinary"
import cookieParser from 'cookie-parser'
import { isAuth } from './middlewares/isAuth.js'
import { Chat } from './models/ChatModel.js'
import { User } from './models/userModel.js'

dotenv.config();

cloudinary.v2.config({
  cloud_name: process.env.Cloudinary_Cloud_Name,
  api_key: process.env.Cloudinary_Api,
  api_secret: process.env.Cloudinary_Secret,
});

const app=express();

app.use(express.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


const port =process.env.PORT;

app.get("/",(req,res)=>{
  res.send("server Working");
});

app.get("/chats", isAuth, async (req, res) => {
  try {
    const chats = await Chat.find({
      users: req.user._id,
    }).populate({
      path: "users",
      select: "name profilePic",
    });

    chats.forEach((chat) => {
      chat.users = chat.users.filter(
        (user) => user._id.toString() !== req.user._id.toString()
      );
    });

    res.json(chats);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.get("/api/user/all",isAuth,async(req,res)=>{
  try{
    const search= req.query.search || ""
  const users= await User.find({
    name:{
      $regex:search,
      $options:"i"
    
    },
    _id:{$ne:req.user._id },
  }).select("-password");

  res.json(users);
  }catch(error){
    res.status(500).json({
      message: error.message,
    });

  }
});

import userRoutes from './routes/userRoutes.js'
import authRoutes from './routes/authRoutes.js'
import postRoutes from './routes/postRoutes.js'
import messageRoutes from "./routes/messageRoutes.js"

app.use("/api/auth",authRoutes);
app.use("/api/user",userRoutes);
app.use("/api/post",postRoutes);
app.use("/api/messages",messageRoutes);

app.listen(port,()=>{
  console.log(`server is running on http://localhost:${port}`);
  connectDb();
});