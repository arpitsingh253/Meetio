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
     const {addToUserHistory} = useContext(AuthContext);
     const generateMeetingCode=()=>{
        setMeetingCode(Math.random().toString(36).slice(2,8));
     }
    let handleJoinVideoCall = async ()=>{
        await addToUserHistory(meetingCode)
       navigate(`/${meetingCode}`)
    }
    return(
    <>
    <div className="navBar">
        <div className="navHeader">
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
                        <h2>Providing Quality Video Call </h2>

                        <div style={{ display: 'flex', gap: "10px" }}>

                            <TextField onChange={e => setMeetingCode(e.target.value)} id="outlined-basic" label="Meeting Code" variant="outlined" />
                            <Button onClick={handleJoinVideoCall} variant='contained'>Join</Button>
                            <TextField value={meetingCode} onChange={e => setMeetingCode(e.target.value)} id="outlined-basic" label="Meeting Code" variant="outlined" />
                            <Button onClick={handleJoinVideoCall} variant='contained'>Join</Button>
                            <Button onClick={generateMeetingCode} variant='outlined'>New Meeting</Button>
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