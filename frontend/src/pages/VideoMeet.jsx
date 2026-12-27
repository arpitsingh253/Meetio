import React, { useRef, useState } from "react"
import "../styles/videoComponent.module.css"

const server_url ="http://localhost:8000";
var  Connections={};

const peerConfigConnection={
    "iceServers":[
        {"urls":"stun:stun.l.google.com.19302"}
    ]
}

export default function VideoMeetComponent(){

    var socketRef= useRef();
    let socketIdRef=useRef();

    let localVideoRef= useRef();

    let [videoAvailable,setVideoAvailable]=useState(true);

    let [audioAvailable,setaudioAvailable]=useState(true);x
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
    return(
        <div>
            {askforUsername==true?
                <div>

                </div>:
                <>
                </>
            }
        </div>
    )
}