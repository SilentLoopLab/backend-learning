import net from "node:net";

export type UserMap = Map<net.Socket, string | null>;