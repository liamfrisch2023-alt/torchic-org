const socket = io();
const messages = document.getElementById("messages");
const empty = document.getElementById("empty");
const statusEl = document.getElementById("status");
const onlineEl = document.getElementById("online");
const usernameEl = document.getElementById("username");
const notice = document.getElementById("notice");

function showMessage(item) {
  empty?.remove();
  const row = document.createElement("div");
  row.className = "message";
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = "🐣";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const meta = document.createElement("div");
  meta.className = "meta";
  const name = document.createElement("b");
  name.textContent = item.username;
  const time = document.createElement("time");
  time.textContent = new Date(item.time).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
  meta.append(name, time);
  bubble.append(meta);
  if (item.type === "text") {
    const text = document.createElement("div");
    text.className = "message-text";
    text.textContent = "🔥 " + item.text + " 🔥";
    bubble.append(text);
  } else {
    const img = document.createElement("img");
    img.src = item.url;
    img.alt = "Shared GIF";
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    bubble.append(img);
  }
  row.append(avatar, bubble);
  messages.append(row);
  messages.scrollTop = messages.scrollHeight;
}
socket.on("connect", () => { statusEl.textContent = "CONNECTED"; });
socket.on("disconnect", () => { statusEl.textContent = "RECONNECTING"; });
socket.on("welcome", data => {
  usernameEl.textContent = data.username;
  data.history.forEach(showMessage);
});
socket.on("message", showMessage);
socket.on("online", count => { onlineEl.textContent = count; });
socket.on("rejected", reason => {
  notice.textContent = reason;
  setTimeout(() => notice.textContent = "", 3500);
});
document.getElementById("send-form").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("message");
  if (input.value.trim().toLowerCase() !== "torchic") {
    notice.textContent = "The only text message is: torchic 🔥";
    setTimeout(() => notice.textContent = "", 2500);
    return;
  }
  socket.emit("send", {type:"text", text:input.value});
  input.value = "";
});
document.getElementById("gif-send").addEventListener("click", () => {
  const input = document.getElementById("gif-url");
  if (!input.value.trim()) return;
  socket.emit("send", {type:"gif", url:input.value.trim()});
  input.value = "";
});