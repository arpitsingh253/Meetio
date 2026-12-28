import React, { useRef, useState, useEffect} from "react"
import "../styles/videoComponent.module.css"
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

const server_url ="http://localhost:8000";
var  Connections={};

const peerConfigConnection={
    "iceServers":[
        {"urls":"stun:stun.l.google.com:19302"}
    ]
}

export default function VideoMeetComponent(){

    var socketRef= useRef();
    let socketIdRef=useRef();

    let localVideoRef= useRef();

    let [videoAvailable,setVideoAvailable]=useState(true);

    let [audioAvailable,setaudioAvailable]=useState(true);
    let [video,setVideo]=useState();
    let [audio,setAudio]=useState();
    let [screen,setScreen]=useState();
    let [showModal,setModal]=useState();
    let [screenAvailable,setscreenAvailable]=useState();
    let [messages,setMessages]=useState();
    let [message,setMessage]=useState();
    let [newMessages,setNewMessages]=useState(0);

    let [askforUsername,setAskForUsername]=useState(true);
    let [username,setUsername]=useState("");

    const videoRef =useRef([]);
    let [videos,setvideo]=useState([]);
    useEffect(()=>{
        const getPermission=async ()=>{
            try{
                const videoPermission = await navigator.mediaDevices.getUserMedia({video:true});
                if(videoPermission){
                    setVideoAvailable(true);
                }
                else{
                    setVideoAvailable(false);
                }
                const audioPermission = await navigator.mediaDevices.getUserMedia({audio:true});
                if(audioPermission){
                    setaudioAvailable(true);
                }
                else{
                    setaudioAvailable(false);
                }
                if(navigator.mediaDevices.getDisplayMedia){
                    setscreenAvailable(true);
                }
                else{
                    setscreenAvailable(false);
                }
                if(videoAvailable|| audioAvailable){
                    const userMediaStream =await navigator.mediaDevices.getUserMedia({video : videoAvailable,audio: audioAvailable});
                    if(userMediaStream){
                        window.localStream = userMediaStream;
                        if(localVideoRef.current){
                            localVideoRef.current.srcObject =userMediaStream;
                        }
                    }
                }
            }
            catch (err){
                    console.log(err)
            }
        };
        getPermission();
    },[]);
    return(
        <div>
            {askforUsername==true?
                <div>
             
                 <h2>enter lobby</h2>
                 <TextField id="outlined-basic" label="Username" value={username} onChange={e=>setUsername(e.target.value)} variant="outlined" />
                    <Button variant="contained">Connect</Button>
                    <div>
                        <video ref={localVideoRef} autoPlay muted></video>
                    </div>
                </div>:
                <>

                </>
            }
        </div>
    )
}