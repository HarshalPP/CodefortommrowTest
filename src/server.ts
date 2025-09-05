import app from "./app"
import { createServer } from "http";
import { Server } from "socket.io";
import "reflect-metadata"
import {socketHandler} from "./sockets/socketHandler"
import { AppDataSource } from "./database";
import { error } from "console";
import "reflect-metadata"

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
    }
});

socketHandler(io)

AppDataSource.initialize().then(()=>{
    httpServer.listen(5000, ()=>{
        console.log("websocket and server is listening on 5000")
    })
})
.catch((error)=>{
    console.log(error)
})