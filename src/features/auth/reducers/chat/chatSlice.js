import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  myId: null,
  chatRoomUsers: [],
  selectedUser: null,
  showUserInfo: false,
  messages: [],
  sidebarOpen: true,
};

const chatSlice = createSlice({
  name: "chatRoom",
  initialState,
  reducers: {
    resetChat: () => initialState,
    setMyId: (state, { payload }) => {
      state.myId = payload;
    },
    setChatRoomUsers: (state, { payload }) => {
      state.chatRoomUsers = payload;
    },
    setUserConnection: (state, { payload }) => {
      if (payload.id === state.selectedUser?.id) {
        state.selectedUser.online = payload.online;
      }
      const user = state.chatRoomUsers.find((u) => u.id === payload.id);
      if (user) user.online = payload.online;
    },
    setMessages: (state, { payload }) => {
      state.messages = payload;
    },
    // Adds a new message, or replaces one that was edited or deleted.
    upsertMessage: (state, { payload }) => {
      const index = state.messages.findIndex((m) => m.id === payload.id);
      if (index === -1) state.messages.push(payload);
      else state.messages[index] = payload;
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    setShowUserInfo: (state, action) => {
      state.showUserInfo = !state.showUserInfo;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
  },
});

export const {
  resetChat,
  setMyId,
  setChatRoomUsers,
  setUserConnection,
  setMessages,
  upsertMessage,
  setSelectedUser,
  setShowUserInfo,
  setSidebarOpen,
} = chatSlice.actions;

/** Messages between me and one other person (or notes to myself). */
export const selectConversation = (userId) => (state) => {
  const { messages, myId } = state.chatRoom;
  return messages.filter(
    (m) =>
      (m.sender === myId && m.receiver === userId) ||
      (m.sender === userId && m.receiver === myId),
  );
};

export default chatSlice.reducer;
