import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import { selectCurrentUser } from "@/features/auth/reducers/login/loginSlice";
import { selectCurrentUserProfile } from "@/features/auth/reducers/user/userProfileSlice";

/** The person whose page this is: /user/:userId, otherwise yourself. */
const useUserData = () => {
  const { userId } = useParams();
  const me = useSelector(selectCurrentUser)?.user;
  const profile = useSelector(selectCurrentUserProfile);

  if (!userId || userId === me?.id) return me;
  // Ignore the previously viewed profile while the new one loads.
  return profile?.id === userId ? profile : undefined;
};

export default useUserData;
