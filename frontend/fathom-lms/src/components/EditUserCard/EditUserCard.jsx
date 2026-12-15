import styles from "./EditUserCard.module.css";
import { useState } from "react";
import { AccountCircle } from "@mui/icons-material";
import { Stack, Button, TextField } from "@mui/material";
import { usePendingAction } from "@/hooks/usePendingAction";
import { USER_STATUS, USER_FIELD_MAX_LENGTH } from "../../constants";

const STATUS_ICON_CLASS = {
  [USER_STATUS.ACTIVE]: styles.statusActive,
  [USER_STATUS.PENDING]: styles.statusPending,
  [USER_STATUS.REJECTED]: styles.statusRejected,
};

export default function EditUserCard({
  initialUser,
  onSave,
  onCancel,
  isCurrentUser,
}) {
  const [user, setUser] = useState(initialUser);
  const editableFields = ["username", "email", "first_name", "last_name"];

  const [pendingSave, runSave] = usePendingAction(onSave);

  const [formErrors, setFormErrors] = useState(
    Object.fromEntries(Object.keys(user).map((key) => [key, false])),
  );

  const handleSave = () => {
    if (validateForm()) {
      runSave(user);
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  const validateForm = () => {
    var isValid = true;
    const currentErrors = {};

    for (const [field, value] of Object.entries(user)) {
      if (editableFields.includes(field) && !value.trim()) {
        currentErrors[field] = true;
        isValid = false;
      }
    }

    setFormErrors(currentErrors);

    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });

    if (value.trim()) {
      setFormErrors({ ...formErrors, [name]: false });
    }
  };

  const statusIconClass = STATUS_ICON_CLASS[user.status] ?? "";

  return (
    <div className={styles.cardContainer}>
      <div className={styles.accountIconContainer}>
        <AccountCircle
          className={`${styles.accountIcon} ${statusIconClass}`}
          sx={{ fontSize: "50px" }}
        />
        {isCurrentUser && <p>(You)</p>}
      </div>
      <div className={styles.userEditContainer}>
        <Stack spacing={1} direction="column" sx={{ width: "100%" }}>
          {Object.entries(user).map(
            ([key, value]) =>
              editableFields.includes(key) && (
                <TextField
                  name={key}
                  id={`${key}-edit`}
                  label={key.replace("_", " ")}
                  variant="outlined"
                  value={value}
                  onChange={handleChange}
                  error={formErrors[key]}
                  disabled={pendingSave}
                  slotProps={{
                    htmlInput: { maxLength: USER_FIELD_MAX_LENGTH[key] },
                  }}
                  sx={{
                    "& .MuiInputLabel-root": {
                      textTransform: "capitalize",
                    },
                    flexGrow: 1,
                  }}
                />
              ),
          )}
        </Stack>
      </div>
      <Stack
        className={styles.buttonContainer}
        spacing={0.5}
        direction="column"
      >
        <Button
          id="save-button"
          onClick={handleSave}
          variant="contained"
          loading={pendingSave}
          sx={{ backgroundColor: "var(--primary-theme)" }}
        >
          Save
        </Button>
        <Button
          id="cancel-button"
          onClick={handleCancel}
          variant="contained"
          disabled={pendingSave}
          sx={{ backgroundColor: "var(--button-grey)" }}
        >
          Cancel
        </Button>
      </Stack>
    </div>
  );
}
