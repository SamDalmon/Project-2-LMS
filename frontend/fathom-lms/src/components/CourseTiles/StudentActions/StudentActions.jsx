import Button from "@mui/material/Button";
import { usePendingAction } from "../../../hooks/usePendingAction";

export default function StudentActions({ isEnrolled, onEnroll, onUnenroll }) {
  const [pendingEnrollment, enroll] = usePendingAction(onEnroll);
  const [pendingUnenrollment, unenroll] = usePendingAction(onUnenroll);

  const buttonStyles = {
    width: "30%",
    minWidth: "max-content",
  };

  const handleClick = async () => {
    if (isEnrolled) {
      unenroll();
    } else {
      enroll();
    }
  };

  return (
    <>
      {isEnrolled ? (
        <Button
          id="unenroll-button"
          variant="contained"
          sx={{
            ...buttonStyles,
            ...{ backgroundColor: "var(--secondary-theme)" },
          }}
          onClick={handleClick}
          loading={pendingUnenrollment}
          disabled={pendingEnrollment}
        >
          Unenroll
        </Button>
      ) : (
        <Button
          id="enroll-button"
          variant="contained"
          sx={{
            ...buttonStyles,
            ...{ backgroundColor: "var(--primary-theme)" },
          }}
          onClick={handleClick}
          loading={pendingEnrollment}
          disabled={pendingUnenrollment}
        >
          Enroll
        </Button>
      )}
    </>
  );
}
