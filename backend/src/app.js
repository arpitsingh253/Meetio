import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
import { connectToSocket } from "./controllers/socketmanager.js";

import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import userRoutes from "./routes/user.routes.js";



const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port",(process.env.PORT || 8000));

app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true, limit: "40kb" }));

app.use("/api/v1/users", userRoutes);
//app.use("/api/v2/users", newuserRoutes);



const start = async () => {
    server.listen(app.get("port"), () => {
        console.log("Server is running on port 8000");
    });

    if (process.env.MONGODB_URI) {
        try {
            const connectionDb = await mongoose.connect(process.env.MONGODB_URI);
            console.log(`MONGO Connected DB host: ${connectionDb.connection.host}`);
        } catch (error) {
            console.error("MongoDB connection failed:", error.message);
        }
    } else {
        console.warn("MONGODB_URI is not set; starting without MongoDB.");
    }
}


start();
