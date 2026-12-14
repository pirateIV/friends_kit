import { socket } from "@/socket";
import { authApi } from "@/app/api/authSlice";
import { postsApi } from "@/features/auth/reducers/posts/postsApi";
import { logout } from "@/features/auth/reducers/login/loginSlice";
import { resetChat } from "@/features/auth/reducers/chat/chatSlice";

/** Forget everything about the current user, so the next one starts clean. */
export const signOut = () => (dispatch) => {
  socket.disconnect();
  dispatch(logout());
  dispatch(resetChat());
  dispatch(authApi.util.resetApiState());
  dispatch(postsApi.util.resetApiState());
};
