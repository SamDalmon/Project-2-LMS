import styles from "./Courses.module.css";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import CourseTile from "../../components/CourseTiles/CourseTile/CourseTile";
import AddCourseButton from "../../components/CourseTiles/AddCourseButton/AddCourseButton";
import DualSwitch from "../../components/DualSwitch";
import { useAuth } from "../../context/AuthContext";
import { coursesApi } from "../../api/coursesApi";
import { isRequestCanceled } from "../../api/apiClient";
import CourseEdit from "../../components/CourseTiles/CourseEdit/CourseEdit";

export default function Courses() {
  const { user } = useAuth();
  const userActive = user.status === "ACTIVE";
  const canAddEdit =
    user.permissions.includes("course_create") &&
    user.permissions.includes("course_update") &&
    userActive;
  const canEnroll =
    user.permissions.includes("course_enroll") &&
    user.permissions.includes("course_un-enroll");
  const [dualSwitchAlignment, setDualSwitchAlignment] = useState("left");
  const [editingId, setEditingId] = useState(null);
  const [allCourses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const NEW_COURSE_ID = -1;

  const filterEnrolled = dualSwitchAlignment === "right";

  const displayCourses = useMemo(() => {
    return filterEnrolled
      ? allCourses.filter((course) => course.is_enrolled)
      : allCourses;
  }, [allCourses, filterEnrolled]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCourses() {
      setLoading(true);
      setError(null);

      try {
        const data = await coursesApi.getAllCourses(controller.signal);
        setCourses(data);
      } catch (err) {
        if (!isRequestCanceled(err)) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();

    return () => controller.abort();
  }, []);

  const updateCourses = (updatedCourse) => {
    setCourses((prevCourses) => {
      return prevCourses.map((course) => {
        return course.id === updatedCourse.id ? updatedCourse : course;
      });
    });
  };

  const handleAdd = async (newCourse) => {
    try {
      const addedCourse = await coursesApi.addCourse(newCourse);
      setCourses((prevCourses) => {
        return [...prevCourses, addedCourse];
      });
      setEditingId(null);
      toast.success(`New course: ${newCourse.title} saved!`);
    } catch (error) {
      console.error(
        `Saving course ${JSON.stringify(newCourse)} failed for ${error}`,
      );
      toast.error(`Saving course ${newCourse.title} failed`);
    }
  };

  const handleUpdate = async (editedCourse) => {
    try {
      const course = await coursesApi.editCourse(editedCourse);
      updateCourses(course);
      setEditingId(null);
      toast.success(`Course: ${editedCourse.title} updated successfully!`);
    } catch (error) {
      console.error(
        `Updating course ${JSON.stringify(editedCourse)} failed for ${error}`,
      );
      toast.error(`Updating course ${editedCourse.title} failed`);
    }
  };

  const handleDelete = async (deleteCourse) => {
    try {
      await coursesApi.deleteCourse(deleteCourse.id);
      setCourses((prevCourses) => {
        return prevCourses.filter((course) => course.id !== deleteCourse.id);
      });
      toast.success(`${deleteCourse.title} deleted successfully!`);
    } catch (error) {
      console.error(
        `Course ${deleteCourse.title} failed to be deleted for ${error}!`,
      );
      toast.error(`Course ${deleteCourse.title} failed to be deleted!`);
    }
  };

  const handleEnroll = async (course) => {
    try {
      await coursesApi.enrollInCourse(course.id);
      updateCourses({ ...course, is_enrolled: true });
    } catch (error) {
      console.error(`Enrollment in course ${course.title} failed for ${error}`);
      toast.error(`Enrollment in course ${course.title} failed`);
    }
  };

  const handleUnenroll = async (course) => {
    try {
      await coursesApi.unEnrollInCourse(course.id);
      updateCourses({ ...course, is_enrolled: false });
    } catch (error) {
      console.error(
        `Un-enrollment in course ${course.title} failed for ${error}`,
      );
      toast.error(`Un-enrollment in course ${course.title} failed`);
    }
  };

  if (loading) return <h2>Loading Courses...</h2>;
  if (error) return <h2>Error: {error}</h2>;

  return (
    <>
      {canEnroll && (
        <DualSwitch
          alignment={dualSwitchAlignment}
          setAlignment={setDualSwitchAlignment}
          textLeft="All Courses"
          colorLeft={"var(--primary-theme)"}
          textRight="Enrolled Courses"
          colorRight={"var(--secondary-theme)"}
        />
      )}
      <MainLayout
        content={
          <div className={styles.courses}>
            {canAddEdit &&
              (editingId === NEW_COURSE_ID ? (
                <CourseEdit
                  key={NEW_COURSE_ID}
                  isNew
                  initialCourse={{ title: "", description: "" }}
                  onSave={handleAdd}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <AddCourseButton onAdd={() => setEditingId(NEW_COURSE_ID)} />
              ))}
            {displayCourses.map((course) =>
              canAddEdit && editingId === course.id ? (
                <CourseEdit
                  key={course.id}
                  initialCourse={course}
                  onSave={handleUpdate}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <CourseTile
                  key={course.id}
                  course={course}
                  canEdit={canAddEdit}
                  canEnroll={canEnroll && (userActive || course.is_enrolled)}
                  onEdit={() => setEditingId(course.id)}
                  onDelete={() => handleDelete(course)}
                  onEnroll={handleEnroll}
                  onUnenroll={handleUnenroll}
                />
              ),
            )}
          </div>
        }
      />
    </>
  );
}
