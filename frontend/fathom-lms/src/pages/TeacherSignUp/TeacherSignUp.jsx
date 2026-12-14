import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { runApiAction } from "../../utils/runApiAction";

export default function TeacherSignUp() {
  const navigate = useNavigate();
  const { teacherSignUp } = useAuth();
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
      () => teacherSignUp({ ...authFields, ...signUpFields }),
      {
        errorMessage: "Unexpected Error while Signing up for Teacher",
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
        title="Teacher Sign Up"
        leftLink={<Link to="/sign-in">Sign In</Link>}
        rightLink={<Link to="/student-sign-up">Student Sign Up</Link>}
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
