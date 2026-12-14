// Set VITE_API_URL (see .env.example) to point at your deployed server.
export const serverURL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export const baseURL = `${serverURL}/api`;
