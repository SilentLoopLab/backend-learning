import net from "node:net";

const clients = new Map<net.Socket, string>(); // every connected socket
const PORT = 4000;

const broadcast = (message: string, client: net.Socket) => {
    for (const other of clients) {
        if (other !== client) {
            other.write(message);
        }
    }
};

const server = net.createServer((socket: net.Socket) => {
    const id = socket.remotePort;
    clients.add(socket);
    console.log(`[${id}] joined, online: ${clients.size}`);
    broadcast(`[${id}] joined, online: ${clients.size}\n`, socket);

    socket.on("data", (chunk) => {
        broadcast(`[${id}] ${chunk}`, socket);
    });

    socket.on("close", () => {
        clients.delete(socket);
        broadcast(`[${id}] left, online: ${clients.size}\n`, socket);
    });

    socket.on("error", () => {});
});

server.listen(PORT, () => console.log(`Chat server on port ${PORT}`));
