import React, { useEffect, useRef, useState,useCallback } from 'react'
import io from "socket.io-client";
import { Badge, IconButton, TextField } from '@mui/material';
import { Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import server from '../environment';
import Avatar from '@mui/material/Avatar';
import PeopleIcon from '@mui/icons-material/People';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';

//const server_url = server;

//var connections = {};

const peerConfig = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
};

function VideoTile({name,stream,videoOn,audioOn,isMe,isScreen}){
    const ref =useRef(null);
    useEffect(()=>{
        if(ref.current && ref.current.srcObject!==stream){
            ref.current.srcObject=stream;
        }
    },[stream]);

    return(
        <div className={styles.tile}>
            <video 
              ref={ref}
              autoPlay
              playsInline
              muted={isMe}
              style={{
                objectFit:"contain",
                objectPosition:"center",
                transform:isMe&& !isScreen?"scaleX(-1)":"none",
                opacity:videoOn?1:0
              }}
            />
               {!videoOn && (
                <Avatar className={styles.tileAvatar} sx={{ width: 80, height: 80, fontSize: 36, bgcolor: "#7657F6" }}>
                    {name.charAt(0).toUpperCase()}
                </Avatar>
            )}
            <div className={styles.tileName}>
                {audioOn ? <MicIcon fontSize="small" /> : <MicOffIcon fontSize="small" sx={{ color: "#ff6b6b" }} />}
                <span>{name}{isMe && name !== "You" ? " (You)" : ""}</span>
            </div>  
        </div>
    )
}

export default function VideoMeetComponent() {

  const meetingCode = window.location.pathname.replace(/^\/|\/$/g, "");
    const room = `/${meetingCode}`;

    const socketRef = useRef(null);
    const peersRef = useRef({});          // socketId -> { pc, stream, ice }
    const micTrackRef = useRef(null);
    const camTrackRef = useRef(null);
    const screenTrackRef = useRef(null);
    const busyRef = useRef(false);
    const leftRef = useRef(false);
    const panelRef = useRef(null);        // "chat", "people" or null

    const [joined, setJoined] = useState(false);
    const [username, setUsername] = useState("");
    const [micOn, setMicOn] = useState(false);       // camera and mic are OFF by default
    const [camOn, setCamOn] = useState(false);
    const [screenOn, setScreenOn] = useState(false);
    const [localStream, setLocalStream] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [panel, setPanel] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [newMessages, setNewMessages] = useState(0);
    const [notice, setNotice] = useState("");
    const [copied, setCopied] = useState("");

    useEffect(() => { panelRef.current = panel; }, [panel]);

    // ask for permission once, then switch the devices off again
    const askPermission = useCallback(async () => {
        if (!navigator.mediaDevices) {
            setNotice("Camera and mic work only on localhost or https.");
            return;
        }
        const request = async (constraints) => {
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            stream.getTracks().forEach((track) => track.stop());
        };
        try {
            await request({ audio: true, video: true });
            setNotice("");
        } catch (e) {
            // one device may be missing; try them one by one
            const results = await Promise.allSettled([request({ audio: true }), request({ video: true })]);
            if (results.every((r) => r.status === "rejected")) {
                setNotice("Camera and mic are blocked. You can still join, see and hear others.");
            }
        }
    }, []);

    const leaveCall = useCallback(() => {
        leftRef.current = true;
        socketRef.current?.disconnect();
        Object.values(peersRef.current).forEach((peer) => peer.pc.close());
        peersRef.current = {};
        [micTrackRef, camTrackRef, screenTrackRef].forEach((ref) => {
            ref.current?.stop();
            ref.current = null;
        });
    }, []);

    useEffect(() => {
        leftRef.current = false;
        askPermission();
        return leaveCall;
    }, [askPermission, leaveCall]);

    const videoTrack = () => screenTrackRef.current || camTrackRef.current;

    // send my current mic / camera / screen to everyone and update my own preview
    const syncMedia = () => {
        Object.values(peersRef.current).forEach(({ pc }) => {
            pc.getTransceivers().forEach((t) => {
                const track = t.receiver.track.kind === "audio" ? micTrackRef.current : videoTrack();
                t.sender.replaceTrack(track).catch((e) => console.log(e));
            });
        });

        const track = videoTrack();
        setLocalStream(track ? new MediaStream([track]) : null);

        const state = {
            audio: Boolean(micTrackRef.current),
            video: Boolean(track),
            screen: Boolean(screenTrackRef.current)
        };
        setMicOn(state.audio);
        setCamOn(Boolean(camTrackRef.current));
        setScreenOn(state.screen);
        socketRef.current?.emit("media-state", state);
    };

    const toggleDevice = async (kind) => {
        if (busyRef.current) return;
        busyRef.current = true;
        const ref = kind === "audio" ? micTrackRef : camTrackRef;
        try {
            if (ref.current) {
                ref.current.stop();       // really off (camera light goes off)
                ref.current = null;
            } else {
                const stream = await navigator.mediaDevices.getUserMedia({ [kind]: true });
                const track = stream.getTracks()[0];
                if (leftRef.current) return track.stop();
                ref.current = track;
                track.onended = () => { ref.current = null; syncMedia(); };
            }
            setNotice("");
            syncMedia();
        } catch (e) {
            setNotice(`Could not use your ${kind === "audio" ? "mic" : "camera"}. Allow it in the browser settings.`);
        } finally {
            busyRef.current = false;
        }
    };

    const stopScreen = () => {
        screenTrackRef.current?.stop();
        screenTrackRef.current = null;
        syncMedia();
    };

    const toggleScreen = async () => {
        if (screenTrackRef.current) return stopScreen();
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const track = stream.getVideoTracks()[0];
            if (leftRef.current) return track.stop();
            screenTrackRef.current = track;
            track.onended = stopScreen;   // "Stop sharing" button of the browser
            syncMedia();
        } catch (e) {
            console.log(e);
        }
    };

    const updateParticipant = (id, changes) => {
        setParticipants((list) => list.map((p) => p.id === id ? { ...p, ...changes } : p));
    };

    const removePeer = (id) => {
        peersRef.current[id]?.pc.close();
        delete peersRef.current[id];
        setParticipants((list) => list.filter((p) => p.id !== id));
    };

    const createPeer = (id) => {
        const pc = new RTCPeerConnection(peerConfig);
        const peer = { pc, stream: new MediaStream(), ice: [] };
        peersRef.current[id] = peer;

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socketRef.current.emit("signal", id, JSON.stringify({ ice: event.candidate }));
            }
        };
        pc.ontrack = (event) => {
            peer.stream.addTrack(event.track);
            updateParticipant(id, { stream: new MediaStream(peer.stream.getTracks()) });
        };
        return peer;
    };

    const sendDescription = async (id, pc, description) => {
        await pc.setLocalDescription(description);
        socketRef.current.emit("signal", id, JSON.stringify({ sdp: pc.localDescription }));
    };

    // the person who joins later calls everyone already in the room
    const callPeer = async (id) => {
        const { pc } = createPeer(id);
        const audio = pc.addTransceiver("audio", { direction: "sendrecv" });
        const video = pc.addTransceiver("video", { direction: "sendrecv" });
        await audio.sender.replaceTrack(micTrackRef.current);
        await video.sender.replaceTrack(videoTrack());
        await sendDescription(id, pc, await pc.createOffer());
    };

    const handleSignal = async (fromId, text) => {
        const signal = JSON.parse(text);
        const peer = peersRef.current[fromId] || createPeer(fromId);
        const { pc } = peer;
        try {
            if (signal.sdp) {
                await pc.setRemoteDescription(signal.sdp);
                if (signal.sdp.type === "offer") {
                    for (const t of pc.getTransceivers()) {
                        t.direction = "sendrecv";
                        await t.sender.replaceTrack(t.receiver.track.kind === "audio" ? micTrackRef.current : videoTrack());
                    }
                    await sendDescription(fromId, pc, await pc.createAnswer());
                }
                for (const ice of peer.ice.splice(0)) await pc.addIceCandidate(ice);
            } else if (signal.ice) {
                if (pc.remoteDescription) await pc.addIceCandidate(signal.ice);
                else peer.ice.push(signal.ice);
            }
        } catch (e) {
            console.log(e);
        }
    };

    const joinCall = (e) => {
        e.preventDefault();
        if (!username.trim()) return;
        setJoined(true);

        const socket = io(server);
        socketRef.current = socket;

        socket.on("connect", () => {
            // also runs again after a reconnect, so start clean
            Object.keys(peersRef.current).forEach(removePeer);
            socket.emit("join-call", room, username.trim());
            syncMedia();
        });
        socket.on("existing-users", (users) => {
            setParticipants(users);
            users.forEach((user) => callPeer(user.id).catch((err) => console.log(err)));
        });
        socket.on("user-joined", (user) => {
            setParticipants((list) => [...list.filter((p) => p.id !== user.id), user]);
        });
        socket.on("signal", handleSignal);
        socket.on("media-state", updateParticipant);
        socket.on("user-left", removePeer);
        socket.on("chat-history", setMessages);
        socket.on("chat-message", (msg) => {
            setMessages((list) => [...list, msg]);
            if (msg.socketId !== socket.id && panelRef.current !== "chat") {
                setNewMessages(0);
                setPanel("chat");        // chat pops up when someone sends a message
            }
        });
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (!message.trim()) return;
        socketRef.current.emit("chat-message", message.trim());
        setMessage("");
    };

    const endCall = () => {
        leaveCall();
        window.location.href = localStorage.getItem("token") ? "/home" : "/";
    };

    const copy = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(label);
            setTimeout(() => setCopied(""), 2000);
        } catch (e) {
            window.prompt("Copy this:", text);
        }
    };

    const togglePanel = (name) => {
        setNewMessages(0);
        setPanel((current) => current === name ? null : name);
    };

    const controls = (
        <>
            <Tooltip title={micOn ? "Turn mic off" : "Turn mic on"}>
                <IconButton aria-label="mic" onClick={() => toggleDevice("audio")} className={micOn ? styles.control : styles.controlOff}>
                    {micOn ? <MicIcon /> : <MicOffIcon />}
                </IconButton>
            </Tooltip>
            <Tooltip title={camOn ? "Turn camera off" : "Turn camera on"}>
                <IconButton aria-label="camera" onClick={() => toggleDevice("video")} className={camOn ? styles.control : styles.controlOff}>
                    {camOn ? <VideocamIcon /> : <VideocamOffIcon />}
                </IconButton>
            </Tooltip>
        </>
    );

    if (!joined) {
        return (
            <div className={styles.lobby}>
                <div className={styles.lobbyCard}>
                    <div className={styles.preview}>
                        <VideoTile name={username.trim() || "You"} stream={localStream} videoOn={Boolean(localStream)} audioOn={micOn} isMe />
                        <div className={styles.previewControls}>{controls}</div>
                    </div>

                    <form className={styles.lobbyForm} onSubmit={joinCall}>
                        <h1>Ready to join?</h1>
                        <p>Camera and mic are off until you turn them on.</p>

                        <div className={styles.codeBox}>
                            <span>Meeting code: <b>{meetingCode}</b></span>
                            <Button size="small" startIcon={<ContentCopyIcon />} onClick={() => copy(meetingCode, "code")}>
                                {copied === "code" ? "Copied" : "Copy"}
                            </Button>
                        </div>

                        <TextField label="Your name" value={username} onChange={e => setUsername(e.target.value)}
                            autoFocus fullWidth slotProps={{ htmlInput: { maxLength: 30 } }} />
                        <Button type="submit" variant="contained" size="large" fullWidth disabled={!username.trim()}>
                            Join Meeting
                        </Button>
                        {notice && <p className={styles.notice}>{notice}</p>}
                    </form>
                </div>
            </div>
        );
    }

    const total = participants.length + 1;
    const columns = Math.ceil(Math.sqrt(total));
    const rows = Math.ceil(total / columns);

    return (
        <div className={styles.meetVideoContainer}>
            <div className={styles.topBar}>
                <span>Meeting code: <b>{meetingCode}</b></span>
                <Button size="small" startIcon={<ContentCopyIcon />} onClick={() => copy(meetingCode, "code")}>
                    {copied === "code" ? "Copied" : "Copy code"}
                </Button>
                <Button size="small" onClick={() => copy(window.location.href, "link")}>
                    {copied === "link" ? "Copied" : "Copy link"}
                </Button>
                {notice && <span className={styles.notice}>{notice}</span>}
            </div>

            <div className={styles.main}>
                <div className={styles.conferenceView}
                    style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
                    <VideoTile name={username.trim()} stream={localStream} videoOn={Boolean(localStream)}
                        audioOn={micOn} isScreen={screenOn} isMe />
                    {participants.map((p) => (
                        <VideoTile key={p.id} name={p.name} stream={p.stream || null} videoOn={p.video}
                            audioOn={p.audio} isScreen={p.screen} />
                    ))}
                </div>

                {panel && (
                    <div className={styles.sidePanel}>
                        <div className={styles.panelHeader}>
                            <h2>{panel === "chat" ? "Chat" : `People (${total})`}</h2>
                            <IconButton aria-label="close panel" onClick={() => setPanel(null)}><CloseIcon /></IconButton>
                        </div>

                        {panel === "people" ? (
                            <div className={styles.panelBody}>
                                {[{ id: "me", name: `${username.trim()} (You)`, audio: micOn, video: Boolean(localStream) }, ...participants].map((p) => (
                                    <div key={p.id} className={styles.person}>
                                        <Avatar sx={{ width: 32, height: 32, bgcolor: "#7657F6" }}>{p.name.charAt(0).toUpperCase()}</Avatar>
                                        <span>{p.name}</span>
                                        {p.audio ? <MicIcon fontSize="small" /> : <MicOffIcon fontSize="small" color="error" />}
                                        {p.video ? <VideocamIcon fontSize="small" /> : <VideocamOffIcon fontSize="small" color="error" />}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <>
                                <div className={styles.panelBody}>
                                    {messages.length === 0 && <p>No Messages Yet</p>}
                                    {messages.map((item, index) => {
                                        const isMine = item.socketId === socketRef.current?.id;
                                        return (
                                            <div key={index} className={isMine ? styles.myMessage : styles.message}>
                                                <Avatar sx={{ width: 32, height: 32, bgcolor: isMine ? "#1976d2" : "#FF9839" }}>
                                                    {item.sender.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <div>
                                                    <strong>{item.sender}</strong>
                                                    <p>{item.data}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <form className={styles.chattingArea} onSubmit={sendMessage}>
                                    <TextField size="small" label="Enter your chat" value={message} onChange={(e) => setMessage(e.target.value)} />
                                    <Button type="submit" variant="contained">Send</Button>
                                </form>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className={styles.buttonContainers}>
                {controls}
                {navigator.mediaDevices?.getDisplayMedia && (
                    <Tooltip title={screenOn ? "Stop sharing" : "Share screen"}>
                        <IconButton aria-label="screen share" onClick={toggleScreen} className={styles.control}>
                            {screenOn ? <StopScreenShareIcon /> : <ScreenShareIcon />}
                        </IconButton>
                    </Tooltip>
                )}
                <Tooltip title="People">
                    <Badge badgeContent={total} color="primary">
                        <IconButton aria-label="people" onClick={() => togglePanel("people")} className={styles.control}>
                            <PeopleIcon />
                        </IconButton>
                    </Badge>
                </Tooltip>
                <Tooltip title="Chat">
                    <Badge badgeContent={newMessages} max={999} color="warning">
                        <IconButton aria-label="chat" onClick={() => togglePanel("chat")} className={styles.control}>
                            <ChatIcon />
                        </IconButton>
                    </Badge>
                </Tooltip>
                <Tooltip title="Leave meeting">
                    <IconButton aria-label="leave" onClick={endCall} className={styles.endCall}>
                        <CallEndIcon />
                    </IconButton>
                </Tooltip>
            </div>
        </div>
    );
}  