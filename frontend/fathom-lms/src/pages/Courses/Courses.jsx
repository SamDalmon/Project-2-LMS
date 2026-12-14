import styles from "./Courses.module.css";
import { useState, useEffect, useMemo } from "react";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import CourseTile from "../../components/CourseTiles/CourseTile/CourseTile";
import AddCourseButton from "../../components/CourseTiles/AddCourseButton/AddCourseButton";
import DualSwitch from "../../components/DualSwitch";
import { useAuth } from "../../context/AuthContext";
import { coursesApi } from "../../api/coursesApi";
import { isRequestCanceled } from "../../api/apiClient";
import CourseEdit from "../../components/CourseTiles/CourseEdit/CourseEdit";
import { runApiAction } from "@/utils/runApiAction";
import { USER_STATUS } from "../../constants";

export default function Courses() {
  const { user } = useAuth();
  const userActive = user.status === USER_STATUS.ACTIVE;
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
    await runApiAction(() => coursesApi.addCourse(newCourse), {
      successMessage: `New course: ${newCourse.title} saved!`,
      errorMessage: `Saving course ${newCourse.title} failed`,
      onSuccess: (addedCourse) => {
        setCourses((prevCourses) => {
          return [...prevCourses, addedCourse];
        });
        setEditingId(null);
      },
    });
  };

  const handleUpdate = async (editedCourse) => {
    await runApiAction(() => coursesApi.editCourse(editedCourse), {
      successMessage: `Course: ${editedCourse.title} updated successfully!`,
      errorMessage: `Updating course ${editedCourse.title} failed`,
      onSuccess: (course) => {
        updateCourses(course);
        setEditingId(null);
      },
    });
  };

  const handleDelete = async (deleteCourse) => {
    await runApiAction(() => coursesApi.deleteCourse(deleteCourse.id), {
      successMessage: `Course: ${deleteCourse.title} deleted successfully!`,
      errorMessage: `Course: ${deleteCourse.title} failed to be deleted!`,
      onSuccess: () => {
        setCourses((prevCourses) => {
          return prevCourses.filter((course) => course.id !== deleteCourse.id);
        });
      },
    });
  };

  const handleEnroll = async (course) => {
    await runApiAction(() => coursesApi.enrollInCourse(course.id), {
      errorMessage: `Enrollment in course ${course.title} failed`,
      onSuccess: () => updateCourses({ ...course, is_enrolled: true }),
    });
  };

  const handleUnenroll = async (course) => {
    await runApiAction(() => coursesApi.unEnrollInCourse(course.id), {
      errorMessage: `Un-enrollment in course ${course.title} failed`,
      onSuccess: () => updateCourses({ ...course, is_enrolled: false }),
    });
  };

  if (loading) return <h2>Loading Courses...</h2>;
  if (error)
    return (
      <>
        <h2>Loading courses failed</h2>
        <p>Error: {error}</p>
      </>
    );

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
