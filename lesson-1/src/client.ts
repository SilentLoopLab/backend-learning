import { error } from 'node:console';
import net from 'node:net'
import readline from "node:readline";

const IP = '127.0.0.1'
const PORT = 4000;

const socket: net.Socket = net.connect(PORT, IP, () => {
    console.log(`connected to ${IP}:${PORT}, my port is ${socket.localPort}`);
})

socket.on('data', chunk => {
    process.stdout.write(chunk.toString());
})

const rl = readline.createInterface({ input: process.stdin });

rl.on("line", (line:string) => {
    socket.write(line + '\n')
})

rl.on("close", () => {
    socket.end();
})

socket.on("end", () => {
    console.log(`Server disconnected`);
    rl.close();
})

socket.on("error", (error: Error) => {
    console.log(`Connection error`, error.message)
})