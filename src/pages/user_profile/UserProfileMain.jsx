import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { profileProps } from "..";
import ProfileMenu from "@/components/ProfileMenu";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileSubHeader from "@/components/ProfileSubHeader";
import BannerUploadModal, {
  UploadFromPcModal,
} from "@/components/modals/banner_modals";
import { Tabs } from "flowbite-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser } from "@/features/auth/reducers/login/loginSlice";
import { Button, Timeline } from "flowbite-react";

import Feed from "@/components/feed/Feed";
import CreatePostBannner from "@/components/layout/posts/CreatePostBanner";
import useCustomLocation from "@/hooks/useCustomLocation";
import { useParams } from "react-router-dom";
import AboutTab from "./profile/AboutTab";
import PostsTab from "./profile/PostsTab";
import { getUserProfileInfo } from "@/features/auth/reducers/user/userProfileSlice";
import useUserData from "@/hooks/useUserData";
import NotifiicationsTab from "./profile/NotifiicationsTab";

const UserProfileMain = ({ children }) => {
  // const { name, user } = useSelector(selectCurrentUser);
  const userData = useUserData();
  // const [currentUser, setCurrentUser] = useState(null);
  const dispatch = useDispatch();

  const { userId } = useParams();
  useEffect(() => {
    if (userId) dispatch(getUserProfileInfo(userId));
  }, [dispatch, userId]);

  const dialogTrigger = useRef();
  const dialogClose = useRef();
  const pcUploadTrigger = useRef();

  const triggerModal = () => {
    dialogTrigger.current.click();
  };

  const triggerPcUpload = () => {
    pcUploadTrigger.current.click();
    dialogClose.current.click();
  };

  const isProfile = !userId;

  return (
    <>
      <div className="profile-content">
        <div {...profileProps}>
          <ProfileHeader triggerModal={triggerModal} />
          <ProfileMenu />
          <ProfileSubHeader />

          <BannerUploadModal
            dialogTrigger={dialogTrigger}
            dialogClose={dialogClose}
            triggerPcUpload={triggerPcUpload}
          />
          <UploadFromPcModal pcUploadTrigger={pcUploadTrigger} />
        </div>
        <div className="mt-4">
          <div className="max-w-[1140px] mx-auto border-t border-gray-400 dark:border-gray-700">
            {children || (
              <Tabs aria-label="Tabs with icons" style="underline">
                <Tabs.Item active title="Posts">
                  <PostsTab />
                </Tabs.Item>
                <Tabs.Item title="About">
                  <AboutTab />
                </Tabs.Item>
                <Tabs.Item title="Friends">
                  <p className="p-4 text-sm text-gray-500">Coming soon.</p>
                </Tabs.Item>
                <Tabs.Item title="Photos">
                  <p className="p-4 text-sm text-gray-500">Coming soon.</p>
                </Tabs.Item>
                {isProfile && (
                  <Tabs.Item title="Notifications">
                    <NotifiicationsTab />
                  </Tabs.Item>
                )}
                {isProfile && (
                  <Tabs.Item title="Settings">
                    <p className="p-4 text-sm text-gray-500">Coming soon.</p>
                  </Tabs.Item>
                )}
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

UserProfileMain.propTypes = {
  children: PropTypes.node,
};

export default UserProfileMain;
