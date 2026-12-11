import { io } from "socket.io-client"
import Cookies from "js-cookie"

// CHANGED: backend root (not /api), from .env
const URL = import.meta.env.VITE_SOCKET_URL

// CHANGED: autoConnect false (docs tip) -> connect only inside the logged in layout
// auth as a function -> every (re)connect sends the latest access token from the cookie
export const socket = io(URL, {
  autoConnect: false,
  auth: (cb) => {
    cb({ token: Cookies.get("accessToken") })
  },
})
