import * as Yup from "yup";
import { useEffect, useState } from "react";
import { submitBtnClass } from ".";
import { Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
// import { Button } from "@material-tailwind/react";
import { useDispatch, useSelector } from "react-redux";

import { useLoginMutation } from "@/app/api/authSlice";
import InputField from "@/components/common/InputField";
import ForgotPassword from "@/components/login/ForgotPassword";
import {
  getCurrentUser,
  setCredentials,
} from "@/features/auth/reducers/login/loginSlice";
import Button from "@/components/common/buttons/Button";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("required!"),
  password: Yup.string()
    .required("required!")
    .min(8, "password must at least be 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one digit",
    ),
});

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [error, setError] = useState("");

  const submitForm = async (values) => {
    setError("");
    try {
      const { token } = await login(values).unwrap();
      dispatch(setCredentials(token));
      await dispatch(getCurrentUser());
    } catch (failure) {
      setError(failure.data?.message || "Cannot reach the server");
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", {
        replace: true,
      });
      // redirect("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, isAuthenticated]);

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={LoginSchema}
      onSubmit={(values) => submitForm(values)}
    >
      <Form>
        <section className="inputs w-full mt-4 space-y-2 xl:w-3/4">
          <div>
            <InputField
              type="email"
              name="email"
              label="Email"
              placeholder="Enter your email address"
            />
            <InputField
              type="password"
              name="password"
              label="Password"
              placeholder="Enter your password"
            />
          </div>

          <ForgotPassword />
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          {/* <Button
            type="submit"
            color="blue"
            fullWidth
            loading={isLoading}
            className={`${submitBtnClass} first-letter:!uppercase !lowercase`}
            disabled={isLoading || isError}
          >
            {isLoading ? "logging in..." : "Login"}
          </Button> */}
          <Button
            type="submit"
            size="large"
            className="w-full"
            loading={isLoading}
          >
            {isLoading ? "Please wait..." : "Login"}
          </Button>
        </section>
      </Form>
    </Formik>
  );
};

export default LoginForm;
