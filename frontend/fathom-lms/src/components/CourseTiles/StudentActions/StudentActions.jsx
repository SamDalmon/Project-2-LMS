import { PRIMARY_THEME, SECONDARY_THEME } from "../../../constants";
import Button from "@mui/material/Button";

export default function StudentActions({
  isEnrolled,
  onEnroll,
  onUnenroll,
}) {
  const buttonStyles = {
    width: "30%",
    minWidth: "max-content",
  };

  const handleClick = async () => {
    if (isEnrolled) {
      onUnenroll();
    } else {
      onEnroll();
    }
  };

  return (
    <>
      {isEnrolled ? (
        <Button
          id="unenroll-button"
          variant="contained"
          sx={{ ...buttonStyles, ...{ backgroundColor: SECONDARY_THEME } }}
          onClick={handleClick}
        >
          Unenroll
        </Button>
      ) : (
        <Button
          id="enroll-button"
          variant="contained"
          sx={{ ...buttonStyles, ...{ backgroundColor: PRIMARY_THEME } }}
          onClick={handleClick}
        >
          Enroll
        </Button>
      )}
    </>
  );
}
