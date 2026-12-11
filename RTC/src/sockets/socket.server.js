import { Server } from "socket.io";

export const initializeSocket = (httpServer) => {
    const io = new Server(httpServer)

    io.on("connection", (socket) => {
        console.log("User connected", socket.id);

        socket.on("miya", (msg) => {
            console.log(msg);

            socket.emit("soya", " thank you!");
        })

        socket.on("ching", (msg) => {
            console.log(msg);
        })


        socket.on("disconnect", () => {
            console.log("User disconnected");
        })
    })
}