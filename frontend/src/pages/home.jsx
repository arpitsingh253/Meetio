import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton, Button, TextField } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import withAuth from "../utils/withAuth";
import { AuthContext } from "../contexts/AuthContext";
import "../App.css";

function HomeComponent(){
    let navigate = useNavigate();
    const [meetingCode,setMeetingCode]= useState("");
     const {addToUserHistory,checkMeeting} = useContext(AuthContext);
    let handleJoinVideoCall = async ()=>{
        const code = meetingCode.trim();
        if(!code) return alert("Enter a meeting code");
        try{
            if(!(await checkMeeting(code)))return alert("Meeting not found");
             await addToUserHistory(code)
             navigate(`/${code}`)
        }catch{
            alert("Could not reach the server");
        }
    }

    const startNewMeeting = async() => {
        const code =Math.random().toString(36).slice(2,8);
        try{
            await addToUserHistory(code);
        }
        catch{}
        navigate(`/${code}`);
    };
    return(
    <>
    <div className="navBar" >
        <div className="navHeader" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
            <img src='/MeetioLogo.png' alt='Meetio logo' />
            <h2>Meetio</h2>
        </div>
        <div style={{display:"flex",alignItems:"center"}}>
            <IconButton onClick={
                        () => {
                            navigate("/history")
                        }
                    }>
                <RestoreIcon/>
                <p>History</p>
            </IconButton>
            <Button onClick={()=>{
                localStorage.removeItem("token")
                    navigate("/auth")}}>
                     Logout   
            </Button>
        </div>
    </div>
      <div className="meetContainer">
                <div className="leftPanel">
                    <div>
                        <h2>Start or join a meeting </h2>

                        <div style={{ display: 'flex', gap: "10px" }}>

                            <TextField onChange={e => setMeetingCode(e.target.value)}  onKeyDown={e=>e.key=="Enter"&&handleJoinVideoCall()}
                            id="outlined-basic" label="Meeting Code" variant="outlined" />
                            <Button onClick={handleJoinVideoCall} variant='contained'>Join</Button>
                            <Button onClick={startNewMeeting} variant='outlined'>New Meeting</Button>
                        </div>
                    </div>
                </div>
                <div className='rightPanel'>
                    <img srcSet='/logo3.png' alt="logophoto" />
                </div>
            </div>
    </>
    )
}

export default withAuth(HomeComponent)