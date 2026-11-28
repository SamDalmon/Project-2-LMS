import styles from "./CourseEdit.module.css";
import { useState } from "react";
import TextField from "@mui/material/TextField";
import TeacherActions from "../TeacherActions/TeacherActions";

export default function CourseEdit({
  initialCourse: { id, title, description },
  isEditing,
  setIsEditing,
  handleCourseChange,
}) {
  const [course, setCourse] = useState({ title, description });

  const [formErrors, setFormErrors] = useState({
    title: false,
    description: false,
  });

  const handleOnEdit = () => {
    setIsEditing();
  };

  const handleSave = () => {
    if (validateForm()) {
      handleCourseChange({ id, ...course });
      setCourse({ title, description });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setCourse({ title, description });
    setIsEditing(false);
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
    <div className={styles.courseEditContainer}>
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
        course={course}
        isEditing={isEditing}
        setIsEditing={handleOnEdit}
        handleSave={handleSave}
        handleCancel={handleCancel}
      />
    </div>
  );
}
