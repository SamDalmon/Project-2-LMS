import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { runApiAction } from "../../utils/runApiAction";

export default function StudentSignUp() {
  const navigate = useNavigate();
  const { studentSignUp } = useAuth();
  const [errors, setErrors] = useState({});
  const [authFields, setAuthFields] = useState({
    username: "",
    password: "",
  });
  const [signUpFields, setSignUpFields] = useState({
    email: "",
    first_name: "",
    last_name: "",
  });

  const handleSignUp = async () => {
    await runApiAction(
      () => studentSignUp({ ...authFields, ...signUpFields }),
      {
        errorMessage: "Unexpected Error while Signing up for Student",
        onSuccess: ({ success, error }) => {
          if (success) {
            navigate("/courses");
          } else {
            setErrors(error);
          }
        },
      },
    );
  };

  return (
    <>
      <AuthLayout
        title="Student Sign Up"
        leftLink={<Link to="/sign-in">Sign In</Link>}
        rightLink={<Link to="/teacher-sign-up">Teacher Sign Up</Link>}
        authFields={authFields}
        setAuthFields={setAuthFields}
        signUpFields={signUpFields}
        setSignUpFields={setSignUpFields}
        onSubmit={handleSignUp}
        authErrors={errors}
        setAuthErrors={setErrors}
      />
    </>
  );
}
