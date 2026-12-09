import net from "node:net";

type Client = {
    socket: net.Socket;
    nick: string | null;
    buffer: string;
};

const clients = new Map<net.Socket, Client>();

function sendTo(client: Client, text: string): void {
    client.socket.write(text + "\n");
}

function broadcast(text: string, except?: Client): void {
    for (const other of clients.values()) {
        if (other === except || other.nick === null) continue;
        sendTo(other, text);
    }
}

function onData(client: Client, chunk: Buffer): void {
    client.buffer += chunk;
    const lines = client.buffer.split("\n");
    client.buffer = lines.pop() ?? ""; // last piece is unfinished: keep it
    for (const line of lines) {
        handleLine(client, line.trim());
    }
}

function handleLine(client: Client, line: string): void {
    if (client.nick === null) return handleNickname(client, line);
    if (line.startsWith("/")) return handleCommand(client, line);
    return handleMessage(client, line);
}

function handleNickname(client: Client, line: string): void {
    if (!line) {
        sendTo(client, "Try again:");
    } else {
        for (const el of clients.values()) {
            if (el.nick === line) {
                sendTo(client, "Nickname taken, try another:");
                return;
            }
        }
        client.nick = line;
        const online = [...clients.values()]
            .filter((c) => c.nick !== null)
            .map((c) => c.nick)
            .join(", ");
        sendTo(client, `Welcome, ${line}! Online: ${online}`);
        broadcast(`* ${line} joined`, client);
    }
}

function handleCommand(client: Client, line: string): void {
    const [command, target, ...words] = line.split(" ");
    switch (command) {
        case "/list": {
            const nickArr: string[] = [];
            for (const el of clients.values()) {
                if (el.nick) nickArr.push(el.nick);
            }
            sendTo(client, `Online: ${nickArr.join(", ")}`);
            break;
        }
        case "/msg": {
            const text = words.join(" ");
            const receiver = [...clients.values()].find((c) => c.nick === target);
            if (!receiver) {
                sendTo(client, `No user named ${target}`);
                break;
            }
            sendTo(receiver, `[private from ${client.nick}] ${text}`);
            sendTo(client, `[private to ${target}] ${text}`);
            break;
        }
        case "/quit":
            sendTo(client, "Bye!");
            client.socket.end(); // the "close" handler announces "left"
            break;
        default:
            sendTo(client, `Unknown command: ${command}`);
            break;
    }
}

function handleMessage(client: Client, line: string): void {
    broadcast(`[${client.nick}] ${line}`, client);
    // step 4: also save it to history
}

const server = net.createServer((socket: net.Socket) => {
    const client: Client = { socket, nick: null, buffer: "" };
    clients.set(socket, client);
    sendTo(client, "Enter your nickname:");

    socket.on("data", (chunk: Buffer) => onData(client, chunk));

    socket.on("close", () => {
        clients.delete(socket);
        if (client.nick) broadcast(`* ${client.nick} left`);
    });

    socket.on("error", () => {});
});

server.listen(4000, () => console.log("Chat server on port 4000"));
