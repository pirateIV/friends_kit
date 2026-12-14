import axios from "axios";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { baseURL } from "@/api/client";
import Avatar from "@/components/common/Avatar";
import { selectCurrentToken } from "@/features/auth/reducers/login/loginSlice";

// The only way to find someone new: without it nobody can be added.
const PeopleSuggestions = () => {
  const token = useSelector(selectCurrentToken);
  const [people, setPeople] = useState([]);

  useEffect(() => {
    axios
      .get(`${baseURL}/users/suggestions`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => setPeople(data))
      .catch(() => setPeople([]));
  }, [token]);

  if (!people.length) return null;

  return (
    <div className="bg-white dark:bg-[#1c232e] shadow border-t dark:border-gray-800 py-3 px-4 rounded-xl">
      <h4 className="font-semibold dark:text-gray-300">People you may know</h4>
      <ul className="mt-3 space-y-3">
        {people.map((person) => (
          <li key={person.id}>
            <Link to={`/user/${person.id}`} className="flex items-center gap-3">
              <Avatar user={person} status={false} />
              <span className="text-sm dark:text-gray-300">
                {person.firstName} {person.lastName}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PeopleSuggestions;
