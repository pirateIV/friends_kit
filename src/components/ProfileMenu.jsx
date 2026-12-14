import { useState } from "react";
import CreatePostModal from "./modals/CreatePostModal";
import { btn2Class, btn2Class2, btnClass, btnClass2, btnClass3 } from ".";
import { useNavigate, useParams } from "react-router-dom";
import {
  getCurrentUser,
  selectCurrentToken,
  selectCurrentUser,
} from "@/features/auth/reducers/login/loginSlice";
import { useDispatch, useSelector } from "react-redux";
import { getUserProfileInfo } from "@/features/auth/reducers/user/userProfileSlice";
import axios from "axios";
import { baseURL } from "@/api/client";

const ProfileMenu = () => {
  const { userId } = useParams();
  const { user } = useSelector(selectCurrentUser);
  const [openModal, setOpenModal] = useState(false);
  const token = useSelector(selectCurrentToken);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isProfile = !userId || userId === user.id;
  const isFriend = user.friends.some((u) => u.id === userId);

  const addFriend = async () => {
    await axios.post(`${baseURL}/friends/${userId}`, null, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await dispatch(getCurrentUser());
    dispatch(getUserProfileInfo(userId));
  };

  const getButtonConfig = () => {
    if (isProfile) {
      return {
        className: btnClass,
        content: "Create Post",
        onClick: () => setOpenModal(true),
      };
    } else if (isFriend) {
      return {
        className: btnClass3,
        content: "Friends ✓",
        disabled: true,
      };
    } else {
      return {
        className: btnClass2,
        content: "Add Friend",
        onClick: addFriend,
      };
    }
  };

  const buttonConfig = getButtonConfig();

  return (
    <>
      <div className="profile-menu flex items-center justify-end mt-3 px-5">
        <div className="flex items-center gap-3 *:min-w-28 *:text-sm *:p-2.5 *:rounded-md *:font-medium">
          <button {...buttonConfig}>{buttonConfig.content}</button>
          <button
            className={isProfile ? btn2Class : btn2Class2}
            onClick={() =>
              navigate(
                isProfile
                  ? "/@me/settings?tab=general"
                  : `/@me/chat?selected=${userId}`,
              )
            }
            // Only friends can message each other.
            disabled={!isProfile && !isFriend}
          >
            {isProfile && (
              <img
                className="x1b0d499 xep6ejk"
                src="https://static.xx.fbcdn.net/rsrc.php/v3/yW/r/OR6SzrfoMFg.png?_nc_eui2=AeGz4njojBTDyD2_Ab65igYy_i5mCW1n3JD-LmYJbWfckK3h4P9cwNlF1P30IrgEvXkeossGcCcQGC7EdJgPMeHg"
                alt=""
                height="16"
                width="16"
              />
            )}
            {isProfile ? "Edit profile" : "Message"}
          </button>
        </div>
      </div>
      <CreatePostModal openModal={openModal} setOpenModal={setOpenModal} />
    </>
  );
};

export default ProfileMenu;
