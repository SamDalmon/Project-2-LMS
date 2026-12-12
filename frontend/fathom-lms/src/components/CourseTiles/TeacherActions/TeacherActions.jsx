import styles from "./TeacherActions.module.css";
import Button from "@mui/material/Button";

export default function TeacherActions({
  isEditing,
  onEdit,
  onDelete,
  onSave,
  onCancel,
}) {
  const buttonStyles = {
    flex: 1,
    maxWidth: "30%",
    minWidth: "max-content",
  };

  return (
    <>
      <div className={styles.actionsContainer}>
        {isEditing ? (
          <>
            <Button
              id="cancel-button"
              variant="contained"
              sx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--button-grey)" },
              }}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              id="save-button"
              variant="contained"
              sx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--primary-theme)" },
              }}
              onClick={onSave}
            >
              Save
            </Button>
          </>
        ) : (
          <>
            <Button
              id="delete-button"
              variant="contained"
              sx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--delete-button-red)" },
              }}
              onClick={onDelete}
            >
              Delete
            </Button>
            <Button
              id="edit-button"
              variant="contained"
              sx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--secondary-theme)" },
              }}
              onClick={onEdit}
            >
              Edit
            </Button>
          </>
        )}
      </div>
    </>
  );
}
