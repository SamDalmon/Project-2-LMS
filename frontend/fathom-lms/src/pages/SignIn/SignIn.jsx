import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useState } from "react";
import AuthLayout from "../../layouts/AuthLayout/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { runApiAction } from "../../utils/runApiAction";

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [authFields, setAuthFields] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleSignIn = async () => {
    await runApiAction(() => login(authFields), {
      errorMessage: "Unexpected Error while Signing in",
      onSuccess: ({ success, error }) => {
        if (success) {
          navigate("/courses");
        } else {
          setErrors(error);
        }
      },
    });
  };

  return (
    <>
      <AuthLayout
        title="Sign In"
        leftLink={<Link to="/student-sign-up">Student Sign Up</Link>}
        rightLink={<Link to="/teacher-sign-up">Teacher Sign Up</Link>}
        authFields={authFields}
        setAuthFields={setAuthFields}
        onSubmit={handleSignIn}
        authErrors={errors}
        setAuthErrors={setErrors}
      />
    </>
  );
}
