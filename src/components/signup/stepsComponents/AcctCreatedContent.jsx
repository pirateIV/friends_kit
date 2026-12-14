import { Button } from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";
import PropTypes from "prop-types";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { btnClass } from ".";
import mailbox from "@/assets/images/signup/cards/mailbox.svg";
import { baseURL } from "@/api/client";
import {
  getCurrentUser,
  setCredentials,
} from "@/features/auth/reducers/login/loginSlice";
import { deleteUserFromStorage } from "@/features/auth/reducers/user/userSlice";

const AcctCreatedContent = ({ next }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitForm = async (e) => {
    e.preventDefault();
    // A page reload forgets the password, so ask for it again.
    if (!user.password) return navigate("/signup/auth");

    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(`${baseURL}/users`, user);
      dispatch(setCredentials(data.token));
      await dispatch(getCurrentUser());
      dispatch(deleteUserFromStorage());
      next();
    } catch (failure) {
      setError(failure.response?.data?.message || "Cannot reach the server");
      setLoading(false);
    }
  };

  const navigate = useNavigate();

  return (
    <section className="space-y-4">
      <img
        src={mailbox}
        className="max-w-[120px] w-full mx-auto"
        alt="mailbox illustration"
      />
      <div className="success-text max-w-[370px] mx-auto text-center">
        <h5 className="font-medium text-[#393a4f] dark:text-[#fafafa]">
          Everything is ready.
        </h5>
        <small className="text-[#999] text-[.9rem]">
          Press the button to create your account and sign in.
        </small>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
      </div>
      <form onSubmit={submitForm} encType="multipart/form-data">
        <Button
          type="submit"
          loading={loading}
          className={`${btnClass} lowercase first-letter:uppercase`}
        >
          Let me in
        </Button>
      </form>
    </section>
  );
};

AcctCreatedContent.propTypes = {
  next: PropTypes.func.isRequired,
};

export default AcctCreatedContent;
