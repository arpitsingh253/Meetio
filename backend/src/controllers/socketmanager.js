import { Server } from "socket.io";

let connections ={};
let messages ={};
let users = {};

export const isRoomActive =(code)=> Boolean (connections[`/${code}`]);
 export const connectToSocket=(server)=>{

    const io = new Server(server,{
        cors:{
            origin:"*",
            methods:["GET","POST"],
            allowedHeaders:["*"],
            credentials:true
        }
    });
    io.on("connection",(socket)=>{
       console.log("something connected");
        socket.on("join-call",(room,name)=>{

            if(users[socket.id]) return;
            const cleanName = String(name||"").trim().slice(0,30)||"Guest";
            if(!connections[room]) connections[room]=[];

            const others = connections[room].map((id)=>({id,...users[id]}));
            
            users[socket.id]={room,name:cleanName,audio:false,video:false,screen:false};
            connections[room].push(socket.id)
            socket.join(room);

            socket.emit("existing-users",others);
            socket.emit("chat-history",messages[room]||[]);
            socket.to(room).emit("user-joined",{id:socket.id,...users[socket.id]});
           
        });

    socket.on("signal",(toId,message)=>{
        io.to(toId).emit("signal",socket.id,message);
    });

    socket.on("media-state",(state)=>{
        const user = users[socket.id];
        if(!users||!state)return;
        user.audio=Boolean(state.audio);
        user.video=Boolean(state.video);
        user.screen=Boolean(state.screen);
        socket.to(user.room).emit("media-state",socket.id,{
            audio:user.audio,
            video:user.video,
            screen:user.screen
        });
    });

        socket.on("chat-message", (data) => {
            const user = users[socket.id];
            if (!user) return;
            const message = { data: String(data), sender: user.name, socketId: socket.id };
            if (!messages[user.room]) messages[user.room] = [];
            messages[user.room].push(message);
            io.to(user.room).emit("chat-message", message);
        });

      socket.on("disconnect", () => {
            const user = users[socket.id];
            if (!user) return;
            const { room } = user;
            delete users[socket.id];
            connections[room] = connections[room].filter((id) => id !== socket.id);
            socket.to(room).emit("user-left", socket.id);

            if (connections[room].length === 0) {
                delete connections[room];
                delete messages[room];
            }
        });
   
});
    return io;
}
