# torchic.org — Global Torchic Chat

A small anonymous real-time chat starter. Visitors receive temporary random names and share one room.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm start
```

Open http://localhost:3000 in multiple browser tabs to test the shared chat.

## GIF rules

Paste a direct HTTPS GIF URL hosted by Tenor or GIPHY. The server accepts those hosts only. Text messages must be exactly `torchic` (case-insensitive).

## Deploy it

1. Create a Node web service on a host such as Render, Railway, or Fly.io.
2. Upload this project (or connect its Git repository).
3. Set the build command to `npm install` and start command to `npm start`.
4. Enable HTTPS and WebSocket support.
5. Add `torchic.org` in the host's custom-domain settings.
6. At your domain registrar, add the DNS records supplied by the host. Do not guess the records; use the exact values your host gives you.

## Important production limitations

- This starter keeps the latest 100 messages in server memory. They disappear when the server restarts.
- It is a single Node process, not yet a horizontally scaled multi-instance service. For very large traffic, add a shared Socket.IO adapter (for example Redis), shared message storage, monitoring, and load testing.
- The online count is the number of connected sockets on this server process.
- There is basic per-connection rate limiting, but a public service still needs stronger abuse controls, reporting/moderation procedures, operational monitoring, and a privacy notice appropriate to its hosting jurisdiction.
- No account is created, but a public server still processes connection metadata such as IP addresses at the network/hosting layer. Do not promise absolute anonymity.
- The app does not register or own the `torchic.org` domain. You must register it and configure DNS separately.
