import styles from "./CourseTile.module.css";
import Stack from "@mui/material/Stack";
import CourseInfo from "../CourseInfo/CourseInfo";
import StudentActions from "../StudentActions/StudentActions";
import TeacherActions from "../TeacherActions/TeacherActions";

export default function CourseTile({
  course,
  canEdit,
  canEnroll,
  onEdit,
  onDelete,
  onEnroll,
  onUnenroll,
}) {
  return (
    <div className={styles.courseTile}>
      <CourseInfo title={course.title} description={course.description} />
      <Stack
        direction="row"
        spacing={1}
        sx={{
          width: "100%",
          justifyContent: "flex-end",
        }}
      >
        {canEdit && (
          <TeacherActions
            isEditing={false}
            onEdit={onEdit}
            onDelete={onDelete}
            onSave={null}
            onCancel={null}
          />
        )}
        {canEnroll && (
          <StudentActions
            isEnrolled={course.is_enrolled}
            onEnroll={() => onEnroll(course)}
            onUnenroll={() => onUnenroll(course)}
          />
        )}
      </Stack>
    </div>
  );
}
