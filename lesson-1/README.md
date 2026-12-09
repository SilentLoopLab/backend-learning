# Lesson 1 — TCP chat on `node:net`

## Goal

Understand what sits under HTTP: IP addresses, ports, TCP connections and sockets.
Build a chat server and client directly on TCP, with no framework.

## Files

- `src/index.ts`: chat server (port 4000)
- `src/client.ts`: chat client (connects to `127.0.0.1:4000`)

## Run

```bash
npm install
npm run dev       # terminal 1: server, restarts on save
npm run client    # terminals 2 and 3: clients (or: nc localhost 4000)
```

## Task: chat v2

- [x] **Step 1. Complete lines only.** Buffer each client's data, split on `\n`, keep the unfinished rest.
- [x] **Step 2. Nicknames.** The first line is the nickname; empty or taken names are asked again.
- [x] **Step 3. Commands.** `/list`, `/msg`, `/quit` (table below).
- [ ] **Step 4. History.** Save public messages to `data/history.jsonl`; a new client receives the last 10.

### Protocol

| Client sends | Result |
|---|---|
| first line | becomes the nickname: `Welcome, <nick>! Online: ...`, others see `* <nick> joined` |
| any text | others see `[<nick>] <text>` |
| `/list` | sender gets `Online: alen, bob` |
| `/msg bob hi` | bob gets `[private from alen] hi`, sender gets `[private to bob] hi` |
| `/quit` | sender gets `Bye!`, others see `* <nick> left` |
| other `/command` | `Unknown command: /command` |

### Step 4 details

Create `src/history.ts`:

```ts
export async function saveMessage(nick: string, text: string): Promise<void>
export async function loadLastMessages(count: number): Promise<string[]>
```

- One JSON object per line: `{"time":"...","nick":"alen","text":"hi bob"}`
- `saveMessage`: `mkdir("data", { recursive: true })`, then `appendFile`
- `loadLastMessages`: `readFile`, split on `\n`, take the last `count`, `JSON.parse` each; return `[]` if the file doesn't exist yet
- Test: chat, restart the server, connect again: the old messages appear

## Notes

- TCP is a byte stream, not messages: chunks can arrive split or glued together, so the protocol needs a delimiter (`\n` here).
- One server port, many sockets: each client is one `net.Socket`, identified by its remote port.
- Always handle the socket `error` event: an unhandled `ECONNRESET` crashes the whole server.
