import {Server , Socket} from "socket.io"
import jwt from "jsonwebtoken"
import { text } from "stream/consumers";

interface AuthPayload{
    id:number;
    username:string
}

const activeSessions:Map<number, string> = new Map();

export function socketHandler(io:Server){
    io.use((socket , next)=>{
        try {

            const token = socket.handshake.auth?.token;
            if(!token)
                return next(new Error("No token provde"))


            const decode = jwt.verify(token , "secretkey") as AuthPayload

            if(activeSessions.has(decode.id)){
                const oldsocketId = activeSessions.get(decode.id)
                if(oldsocketId && io.sockets.sockets.get(oldsocketId)){
                    io.sockets.sockets.get(oldsocketId)?.disconnect(true)

                }
            }


            activeSessions.set(decode.id, socket.id);
            (socket as any).user=decode;
            next()
            
        } catch (error) {
            next (new Error("Authication failed"))
        }
    })

    io.on("connection" , (socket:Socket)=>{
        const user = (socket as any).user;
        console.log(`${user.username} connect withs ${socket.id}`)
        socket.join(`user${user.id}`)


        socket.on("message" , (data)=>{
            console.log("usename" , data)

         io.to("global").emit("message", {
            user:user.username,
            text:data
        })
        })

        socket.on("joinRoom" , (room)=>{
            socket.join(room),
            socket.emit(`joined , ${room}`)
        })


        socket.on("disconnect", ()=>{
            console.log(`${user.username} Disconnected.........`)
        })

        activeSessions.delete(user.id)

    })
}


// Real time socket handler //

// export const socketHandler = (io:any) => {
//     io.on("connection", (socket:any) => {
//         console.log("New client connected: " + socket.id);


//         // join room
//         socket.on("joinRoom", (userId:string)=>{
//             socket.join(userId);
//             console.log(`User with ID ${userId} joined room ${userId}`);
//         })

//         // message to room //

//         socket.on("sendMessage", ({ room, message }: { room: string; message: string }) => {
//             io.to(room).emit("newMessage", {message});
//         }
//     )

//         socket.on("disconnect", () => {
//             console.log("Client disconnected: " + socket.id);
//         }

//     );
        
        
//     })
// }