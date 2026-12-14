import { io } from "socket.io-client";
import { serverURL } from "@/api/client";

export const socket = io(serverURL, { autoConnect: false });
