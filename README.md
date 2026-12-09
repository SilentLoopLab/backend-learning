# Backend learning

Learning backend development step by step, from networking basics to microservices and sharding.
Each lesson is a separate Node.js + TypeScript project.

## Lessons

| # | Topic | Folder |
|---|---|---|
| 1 | TCP, ports, sockets: a chat server and client on `node:net` | [lesson-1](./lesson-1) |

## Requirements

- Node.js **22.18 or newer**: it runs `.ts` files directly, with no build step. Check with `node -v`.

## Run a lesson

```bash
cd lesson-1
npm install
npm run dev
```

Each lesson's own README explains the task and how to test it.

## Start a new lesson

```bash
cp -R templates/lesson lesson-2
cd lesson-2
npm pkg set name=lesson-2
npm install
npm run dev
```

Then add a row to the table above.

## Structure

```
backend-learning/
├── README.md
├── .gitignore
├── templates/lesson/   # starting point for every new lesson
├── lesson-1/
│   ├── README.md       # task + how to run
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
└── lesson-2/ ...
```
