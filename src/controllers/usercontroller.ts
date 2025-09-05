import type { Request, Response } from "express";
import { AppDataSource } from "../database"
import { User } from "../entities/User"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";


const userReo= AppDataSource.getRepository(User);

const activeSessions:Map<number, string> = new Map();


export const registerUser = async (req: Request, res: Response) => {
    try {

        const {email,password}=req.body;
        const hashed = await bcrypt.hash(password , 10);
        const user = userReo.create({email,password:hashed});
        await userReo.save(user);
        res.status(201).json({message:"User Registered Successfully"});
        
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error"});
        
    }
}


// Login User

export const loginUser = async (req: Request, res: Response) => {
    try{

        const {email,password}=req.body;
        const user = await userReo.findOneBy({email});
        if(!user){
            return res.status(400).json({message:"Invalid Credentials"});
        }

        const isMatch = await bcrypt.compare(password , user.password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid Credentials"});
        }

        const token = jwt.sign({id:user.id } , process.env.JWT_SECRET! , {
            expiresIn:"1d"
        })

        activeSessions.set(user.id, token);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(200).json({message:"Login Successful"});

    }catch{
     return res.status(500).json({message:"Internal Server Error"});
    }
}
