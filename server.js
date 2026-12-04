
const express = require("express");
const http = require("http");
const helmet = require("helmet");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  maxHttpBufferSize: 16 * 1024,
  cors: { origin: false }
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://cdn.socket.io", "https://tenor.com", "https://*.tenor.com", "https://giphy.com", "https://*.giphy.com"],
      imgSrc: ["'self'", "data:", "https://*.tenor.com", "https://tenor.com", "https://*.giphy.com", "https://giphy.com"],
      frameSrc: ["https://tenor.com", "https://*.tenor.com", "https://giphy.com", "https://*.giphy.com"],
      connectSrc: ["'self'", "ws:", "wss:"],
      styleSrc: ["'self'", "'unsafe-inline'"]
    }
  }
}));

app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const MAX_HISTORY = 100;
const history = [];
const rate = new Map();

const GIF_HOSTS = new Set([
  "tenor.com", "www.tenor.com",
  "giphy.com", "www.giphy.com",
  "media.tenor.com", "media.giphy.com",
  "i.giphy.com"
]);

function validGifUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" &&
      GIF_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function username() {
  return "Torchic" + Math.floor(1000 + Math.random() * 9000);
}

function allowMessage(id) {
  const now = Date.now();
  const recent = (rate.get(id) || [])
    .filter(t => now - t < 10000);

  if (recent.length >= 4) return false;

  recent.push(now);
  rate.set(id, recent);
  return true;
}

function onlineCount() {
  return io.engine.clientsCount;
}

io.on("connection", socket => {
  socket.data.username = username();

  socket.emit("welcome", {
    username: socket.data.username,
    history
  });

  io.emit("online", onlineCount());

  socket.on("send", payload => {
    if (!allowMessage(socket.id)) {
      socket.emit("rejected", "Please wait before sending another message.");
      return;
    }

    let message;

    if (
      payload &&
      payload.type === "text" &&
      typeof payload.text === "string"
    ) {
      const text = payload.text.trim();

      if (!text || text.length > 500) {
        socket.emit("rejected", "Messages must be 1–500 characters.");
        return;
      }

      message = { type: "text", text };

    } else if (
      payload &&
      payload.type === "gif" &&
      typeof payload.url === "string" &&
      payload.url.length <= 1000 &&
      validGifUrl(payload.url)
    ) {
      message = { type: "gif", url: payload.url };

    } else {
      socket.emit("rejected", "Invalid message.");
      return;
    }

    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      username: socket.data.username,
      time: new Date().toISOString(),
      ...message
    };

    history.push(item);

    if (history.length > MAX_HISTORY) {
      history.shift();
    }

    io.emit("message", item);
  });

  socket.on("disconnect", () => {
    rate.delete(socket.id);
    io.emit("online", onlineCount());
  });
});

server.listen(PORT, () => {
  console.log(`torchic.org chat server listening on ${PORT}`);
});
