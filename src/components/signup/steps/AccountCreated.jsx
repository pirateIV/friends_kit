import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { stepProps } from ".";
import SignupCard from "@/components/common/SignupCard";
import SignupWrapper from "@/components/common/SignupWrapper";
import { setProgress } from "@/redux/reducers/progressReducer";
import AcctCreatedContent from "../stepsComponents/AcctCreatedContent";

const AccountCreated = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    dispatch(setProgress(100));
  }, [dispatch]);
  const next = () => navigate("/", { replace: true });

  return (
    <SignupWrapper {...stepProps.accountCreated}>
      <SignupCard>
        <AcctCreatedContent next={next} />
      </SignupCard>
    </SignupWrapper>
  );
};

export default AccountCreated;
