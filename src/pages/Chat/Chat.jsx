import { socket } from "@/socket";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ChatRoomList from "./components/ChatRoomList";
import SideMenu from "./components/SideMenu";
import { useDispatch, useSelector } from "react-redux";
import {
  setChatRoomUsers,
  setMessages,
  setMyId,
  setSelectedUser,
  setUserConnection,
  upsertMessage,
} from "@/features/auth/reducers/chat/chatSlice";
import { selectCurrentToken } from "@/features/auth/reducers/login/loginSlice";
import ChatInputSection from "./components/ChatInputSection";
import UserProfileSidebar from "./components/UserProfileSidebar";
import ChatTopHeader from "./components/ChatTopHeader";
import UserChatContainer from "./UserChat";
import ChatConversation from "./ChatConversation";

const Chat = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth.user);
  const token = useSelector(selectCurrentToken);
  const chatWith = useSearchParams()[0].get("selected");

  useEffect(() => {
    const roomUsers = [user, ...user.friends].map((person) => ({
      ...person,
      self: person.id === user.id,
      online: person.id === user.id,
    }));
    dispatch(setMyId(user.id));
    dispatch(setChatRoomUsers(roomUsers));
    // Arriving from a profile's "Message" button opens that conversation.
    const person = roomUsers.find((u) => u.id === chatWith);
    if (person) dispatch(setSelectedUser(person));

    // Listen first, then connect, so no early event is missed.
    socket.on("user connected", (p) => dispatch(setUserConnection(p)));
    socket.on("user disconnected", (p) => dispatch(setUserConnection(p)));
    socket.on("previousMessages", (all) => dispatch(setMessages(all)));
    socket.on("private message", (m) => dispatch(upsertMessage(m)));
    socket.on("message updated", (m) => dispatch(upsertMessage(m)));
    socket.auth = { token };
    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
    // Connect once per visit; chatWith only matters on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, token, user]);

  return (
    <div className="flex">
      <div className="flex-1 flex-row bg-[#f2f2f2] max-h-screen overflow-hidden grid lg:grid-cols-[auto_auto_1fr] dark:bg-[#2e2e2e]">
        <SideMenu user={user} />
        <ChatRoomList />

        <UserChatContainer>
          <div className="relative flex flex-col w-full h-full transition duration-300">
            <ChatTopHeader />
            <ChatConversation />
            <ChatInputSection />
          </div>
          <UserProfileSidebar />
        </UserChatContainer>
      </div>
    </div>
  );
};

export default Chat;
