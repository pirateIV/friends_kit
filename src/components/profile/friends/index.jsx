import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart,
  faBell,
  faCoffee,
  faEnvelope,
} from "@fortawesome/free-solid-svg-icons";

export const dropdownItems = [
  {
    title: "Close Friends",
    icon: <FontAwesomeIcon icon={faHeart} className="text-red-500" />,
    description: "Your closest friends list.",
  },
  {
    title: "Followed",
    icon: <FontAwesomeIcon icon={faBell} className="text-blue-500" />,
    description: "Friends you are following.",
  },
  {
    title: "Work relations",
    icon: <FontAwesomeIcon icon={faCoffee} className="text-yellow-500" />,
    description: "Your work relations.",
  },
  {
    title: "Friend Requests",
    icon: <FontAwesomeIcon icon={faEnvelope} className="text-green-500" />,
    description: "Your pending friend requests.",
  },
];
