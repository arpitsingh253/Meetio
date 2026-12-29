import httpStatus from "http-status";
import { User } from "../models/user.models.js";
import bcrypt ,{hash} from "bcrypt";
import crypto from "crypto"; 
import { Meeting } from "../models/meeting.models.js";

const login= async(req,res)=>{
    const { username, password } = req.body;
    if(!username || !password){
        return res.status(400).json({message:"Username and password are required"});
    }
   try{
    const user =await User.findOne({username});
    if(!user){
        return res.status(httpStatus.NOT_FOUND).json({message:"User not found"});
    }
    let isPasscorrect= await  bcrypt.compare(password,user.password);
    if( isPasscorrect ){
        let token = crypto.randomBytes(20).toString("hex");
        user.token=token;
        await user.save();
        return res.status(httpStatus.OK).json({message:"Login successful",token:token});
    }
    else{
        return res.status(httpStatus.UNAUTHORIZED).json({message:"Invalid username or password"});
    }
   }
   catch(e){
    return res.status(500).json({message:"Error occurred while logging in"});
   }
}
const register= async(req,res)=>{
    const { name,username,password} = req.body;

    try{
        const exitsingUser= await User.findOne({username});
        if(exitsingUser){
            return res.status(httpStatus.FOUND).json({message:"Username already exists"});
        }
        const hasedPassword = await bcrypt.hash(password,10);

        const newUser= new User({
            name:name,
            username:username,
            password:hasedPassword
        });
        await newUser.save();
        res.status(httpStatus.CREATED).json({message:"User created successfully"});
    }catch(e){
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({message:"Error creating user"});
    }
}
const getUserHistory=async(req,res)=>{
    const {token}=req.query;
    try{
        const user =await User.findOne({token:token});
        const meetings = await Meeting.find({user_id:user.username})
        res.json(meetings)
    }catch(e){
        res.json({message :`Something went wrong ${e}`})
    }
}
const addToHistory = async(req,res)=>{
    const {token,meeting_code}=req.body;
    try{
        const user= await User.findOne({token:token});
        const newMeeting = new Meeting({
            user_id:user.username,
            meetingCode: meeting_code
        })
        await newMeeting.save();
        res.status(httpStatus.CREATED).json({message:"Added to the meeting"})
    }
    catch(e){
        res.json({message:`Something went wrong ${e}`})
    }

}

export {login,register,getUserHistory,addToHistory};
