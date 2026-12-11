import app from "./app/app.js"
import { createServer } from 'node:http'
import { initializeSocket } from "./sockets/socket.server.js"; 

const httpServer = createServer(app);

initializeSocket(httpServer);

httpServer.listen(3001, () => {
    console.log(`Server is running on port 3001`);
})