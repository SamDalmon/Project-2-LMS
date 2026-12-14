import styles from "./AddCourseButton.module.css";
import { ControlPoint } from "@mui/icons-material";

export default function AddCourseButton({ onAdd }) {
  return (
    <button className={styles.mainContainer} onClick={onAdd}>
      <div className={styles.contentContainer}>
        <ControlPoint
          sx={{
            fontSize: 80,
            color: "var(--dark-text)",
          }}
        />
        <h2>Add Course</h2>
      </div>
    </button>
  );
}
