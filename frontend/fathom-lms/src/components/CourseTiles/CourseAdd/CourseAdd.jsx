import styles from "./CourseAdd.module.css";
import { ControlPoint } from "@mui/icons-material";
import { DARK_TEXT } from "../../../constants";

import CourseEdit from "../CourseEdit/CourseEdit";

export default function CourseAdd({
  isEditing,
  onEdit,
  onSave,
  onCancel,
}) {
  return (
    <>
      <div
        className={styles.mainContainer}
        is-editing={isEditing.toString()}
        aria-label="Add Course"
      >
        {isEditing ? (
          <div className={styles.editContainer}>
            <CourseEdit
              initialCourse={{ title: "", description: "" }}
              onEdit={onEdit}
              onSave={onSave}
              onCancel={onCancel}
            />
          </div>
        ) : (
          <div
            className={styles.addContainer}
            onClick={() => onEdit()}
          >
            <div className={styles.contentContainer}>
              <ControlPoint
                sx={{
                  fontSize: 80,
                  color: DARK_TEXT,
                }}
              />
              <h2>Add Course</h2>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
