import styles from "./CourseEdit.module.css";
import { useState } from "react";
import TextField from "@mui/material/TextField";
import TeacherActions from "../TeacherActions/TeacherActions";
import { usePendingAction } from "@/hooks/usePendingAction";
import { COURSE_FIELD_MAX_LENGTH } from "@/constants";

export default function CourseEdit({
  initialCourse: { id, title, description },
  isNew = false,
  onSave,
  onCancel,
}) {
  const [pendingSave, runSave] = usePendingAction(onSave);

  const [course, setCourse] = useState({ title, description });

  const [formErrors, setFormErrors] = useState({
    title: false,
    description: false,
  });

  const handleSave = () => {
    if (validateForm()) {
      runSave({ id, ...course });
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  const validateForm = () => {
    var isValid = true;
    const currentErrors = {};

    for (const [field, value] of Object.entries(course)) {
      if (!value.trim()) {
        currentErrors[field] = true;
        isValid = false;
      }
    }

    setFormErrors(currentErrors);

    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCourse({ ...course, [name]: value });

    if (value.trim()) {
      setFormErrors({ ...formErrors, [name]: false });
    }
  };

  return (
    <div className={`${styles.courseEditContainer} ${isNew ? styles.new : ""}`}>
      <div className={styles.editContainer}>
        <TextField
          name="title"
          id="title-edit"
          label="Edit Title"
          variant="outlined"
          multiline
          value={course.title}
          onChange={handleChange}
          error={formErrors.title}
          disabled={pendingSave}
          slotProps={{
            htmlInput: { maxLength: COURSE_FIELD_MAX_LENGTH.title },
          }}
          sx={{
            width: "100%",
            "& fieldset": {
              borderBottomLeftRadius: "0px",
              borderBottomRightRadius: "0px",
            },
          }}
        />
        <TextField
          name="description"
          id="description-edit"
          label="Edit Description"
          variant="outlined"
          multiline
          value={course.description}
          onChange={handleChange}
          error={formErrors.description}
          disabled={pendingSave}
          slotProps={{
            htmlInput: { maxLength: COURSE_FIELD_MAX_LENGTH.description },
          }}
          sx={{
            width: "100%",
            "& fieldset": {
              borderTopLeftRadius: "0px",
              borderTopRightRadius: "0px",
            },
          }}
        />
      </div>
      <TeacherActions
        isEditing={true}
        isSaving={pendingSave}
        onEdit={null}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
