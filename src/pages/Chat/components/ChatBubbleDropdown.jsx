import { cn } from "@/lib/utils";
import { socket } from "@/socket";

const ChatBubbleDropdown = ({ messageFromSelf, message, id }) => {
  const text = message.join("\n");

  const handleEditMessage = () => {
    const edited = window.prompt("Edit message", text);
    if (edited?.trim() && edited !== text) {
      socket.emit("edit:message", { id, message: edited.split("\n") });
    }
  };

  const handleDeleteMessage = () => socket.emit("delete:message", id);
  const handleCopyMessage = () => navigator.clipboard.writeText(text);

  return (
    <button
      className={cn(
        "chat-bubble__options-button group relative inline-block",
        messageFromSelf ? "-right-2" : "hidden",
      )}
    >
      <i className="bx bx-dots-vertical-rounded align-middle"></i>

      <div className="chat-bubble__dropdown group-focus:block hidden absolute right-5 top-6">
        <ul className="space-y-1 text-slate-900 dark:text-white text-xs font-medium">
          <li
            className="chat-bubble__dropdown-item"
            onClick={handleEditMessage}
          >
            <i className="bx bxs-edit me-2 text-gray-600 dark:text-gray-300"></i>
            Edit
          </li>
          <li
            className="chat-bubble__dropdown-item"
            onClick={handleDeleteMessage}
          >
            <i className="bx bxs-trash me-2 text-red-400 dark:text-red-500"></i>
            Delete
          </li>
          <li
            className="chat-bubble__dropdown-item"
            onClick={handleCopyMessage}
          >
            <i className="bx bx-clipboard me-2 text-gray-600 dark:text-gray-300"></i>
            Copy Message
          </li>
        </ul>
      </div>
    </button>
  );
};

export default ChatBubbleDropdown;
