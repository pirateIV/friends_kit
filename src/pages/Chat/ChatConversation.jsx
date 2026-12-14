import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";

import { groupMessagesByDate } from "@/helpers";
import { selectConversation } from "@/features/auth/reducers/chat/chatSlice";
import ChatBubble from "./components/ChatBubble";

const ChatConversation = () => {
  const selectedUser = useSelector((state) => state.chatRoom.selectedUser);
  const messages = useSelector((state) => state.chatRoom.messages);
  const conversation = useSelector(selectConversation(selectedUser?.id));
  const groupedMessages = groupMessagesByDate(conversation);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedUser, messages]);

  return (
    <div className="chat-conversation p-4 lg:p-6 h-[calc(100vh-115px)] overflow-y-auto">
      <div className="mt-20 md:px-4">
        {Object.keys(groupedMessages).map((dateLabel) => (
          <React.Fragment key={dateLabel}>
            <div className="sticky top-20 my-10">
              <div className="relative w-24 mx-auto py-1 px-2 text-white text-xs text-center uppercase rounded-full z-20 bg-[#3d70b2]">
                {dateLabel}
              </div>
            </div>

            {groupedMessages[dateLabel].map((message) => (
              <ChatBubble key={message.id} content={message} />
            ))}
          </React.Fragment>
        ))}
      </div>

      <div className="p-2.5" ref={bottomRef}></div>
    </div>
  );
};

export default ChatConversation;
