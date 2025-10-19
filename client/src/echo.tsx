import Echo from "laravel-echo";
import Pusher from "pusher-js";
// KHÔNG cần import Pusher khi dùng Reverb
window.Pusher = Pusher;

export const echo = new Echo({
  broadcaster: "reverb",
  key: "x2jpumljbaelqokba0gn",
  wsHost: "localhost",
  wsPort: 8080,
  wssPort: 8080,
  forceTLS: false, // vì bạn dùng http
  enabledTransports: ["ws", "wss"],
});
