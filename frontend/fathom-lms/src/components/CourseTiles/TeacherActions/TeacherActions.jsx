import styles from "./TeacherActions.module.css";
import Button from "@mui/material/Button";
import DeleteConfirmationButton from "../../DeleteConfirmationButton";

export default function TeacherActions({
  isEditing,
  isSaving = false,
  onEdit,
  onDelete,
  onSave,
  onCancel,
}) {
  const buttonStyles = {
    flex: 1,
    maxWidth: "30%",
    minWidth: "max-content",
    color: "white",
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
              disabled={isSaving}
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
              loading={isSaving}
            >
              Save
            </Button>
          </>
        ) : (
          <>
            <DeleteConfirmationButton
              deleteSx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--delete-button-red)" },
              }}
              cancelSx={{
                ...buttonStyles,
                ...{ backgroundColor: "var(--button-grey)" },
              }}
              title="Delete course?"
              description="Are you sure you want to delete this course?"
              onConfirm={onDelete}
            />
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
