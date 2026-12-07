import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Courses from "./Courses";
import { beforeEach } from "vitest";
import {
  renderWithAuth,
  teacherUser,
  studentUser,
} from "../../test/test-utils";

vi.mock("axios", () => import("../../__mocks__/axios.js"));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Courses", () => {
  const mockCourses = {
    status: 200,
    data: [
      {
        id: 1,
        title: "Amazing Course 1",
        description: "This is the first amazing course",
        is_enrolled: false,
      },
      {
        id: 2,
        title: "Amazing Course 2",
        description: "This is the second amazing course",
        is_enrolled: false,
      },
      {
        id: 3,
        title: "Amazing Course 3",
        description: "This is the third amazing course",
        is_enrolled: false,
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders courses page for student", async () => {
    axios.get.mockResolvedValueOnce(mockCourses);

    renderWithAuth(<Courses />, { authValue: { user: studentUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const allCoursesButton = screen.getByText(/all courses/i);
    expect(allCoursesButton).toBeInTheDocument();
    expect(screen.getByText(/enrolled courses/i)).toBeInTheDocument();

    mockCourses.data.forEach((course) => {
      expect(screen.getByText(course.title)).toBeInTheDocument();
      expect(screen.getByText(course.description)).toBeInTheDocument();
    });
  });

  it("renders enrolled courses for student", async () => {
    const coursesList = { ...mockCourses };
    coursesList.data[2].is_enrolled = true;
    axios.get.mockResolvedValueOnce(coursesList);
    const user = userEvent.setup();

    renderWithAuth(<Courses />, { authValue: { user: studentUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const allCoursesButton = screen.getByText(/all courses/i);
    const enrolledCoursesButton = screen.getByText(/enrolled courses/i);
    expect(allCoursesButton).toBeInTheDocument();
    expect(enrolledCoursesButton).toBeInTheDocument();

    coursesList.data.forEach((course) => {
      expect(screen.getByText(course.title)).toBeInTheDocument();
      expect(screen.getByText(course.description)).toBeInTheDocument();
    });

    await user.click(enrolledCoursesButton);

    coursesList.data.forEach((course) => {
      if (course.is_enrolled) {
        expect(screen.getByText(course.title)).toBeInTheDocument();
        expect(screen.getByText(course.description)).toBeInTheDocument();
      } else {
        expect(screen.queryByText(course.title)).not.toBeInTheDocument();
        expect(screen.queryByText(course.description)).not.toBeInTheDocument();
      }
    });
  });

  it("processes enroll action for student", async () => {
    const mockCourse = { ...mockCourses, data: [mockCourses.data[0]] };
    axios.get.mockResolvedValueOnce(mockCourse);
    axios.post.mockResolvedValueOnce({
      data: {
        status: 201,
        detail: "Successfully enrolled in the course",
      },
    });
    const user = userEvent.setup();

    renderWithAuth(<Courses />, { authValue: { user: studentUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const enrollButton = screen.getByText(/\benroll\b/i);
    expect(enrollButton).toBeInTheDocument();

    await user.click(enrollButton);

    expect(axios.post).toHaveBeenCalledWith(
      `/api/courses/${mockCourse.data[0].id}/enroll/`,
    );

    const unEnrollButton = await screen.findByText(/unenroll/i);
    expect(unEnrollButton).toBeInTheDocument();
    expect(screen.queryByText(/\benroll\b/i)).not.toBeInTheDocument();
  });

  it("processes unenroll action for student", async () => {
    const mockCourse = {
      ...mockCourses,
      data: [{ ...mockCourses.data[0], is_enrolled: true }],
    };

    axios.get.mockResolvedValueOnce(mockCourse);
    axios.delete.mockResolvedValueOnce({
      data: {
        status: 204,
      },
    });
    const user = userEvent.setup();

    renderWithAuth(<Courses />, { authValue: { user: studentUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const unenrollButton = screen.getByText(/unenroll/i);
    expect(unenrollButton).toBeInTheDocument();

    await user.click(unenrollButton);

    expect(axios.delete).toHaveBeenCalledWith(
      `/api/courses/${mockCourse.data[0].id}/unenroll/`,
    );

    const enrollButton = screen.getByText(/\benroll\b/i);
    expect(enrollButton).toBeInTheDocument();
    expect(screen.queryByText(/unenroll/i)).not.toBeInTheDocument();
  });

  it("renders courses page for teacher", async () => {
    axios.get.mockResolvedValueOnce(mockCourses);

    renderWithAuth(<Courses />, { authValue: { user: teacherUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText(/add course/i)).toBeInTheDocument();

    mockCourses.data.forEach((course) => {
      expect(screen.getByText(course.title)).toBeInTheDocument();
      expect(screen.getByText(course.description)).toBeInTheDocument();
    });
  });

  it("processes course add for teacher", async () => {
    axios.get.mockResolvedValueOnce(mockCourses);
    const newCourse = {
      title: "Unique course title",
      description: "Unique course description",
    };
    axios.post.mockResolvedValueOnce({
      status: 201,
      data: { id: -1, ...newCourse },
    });
    const user = userEvent.setup();

    renderWithAuth(<Courses />, { authValue: { user: teacherUser } });
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const addCourseButton = screen.getByText(/add course/i);
    await user.click(addCourseButton);

    const titleInput = screen.getByLabelText(/edit title/i);
    const descriptionInput = screen.getByLabelText(/edit description/i);
    const saveButton = screen.getByText(/save/i);
    expect(titleInput).toBeInTheDocument();
    expect(descriptionInput).toBeInTheDocument();
    expect(saveButton).toBeInTheDocument();

    await user.type(titleInput, newCourse.title);
    await user.type(descriptionInput, newCourse.description);
    await user.click(saveButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith("/api/courses/", newCourse);
    });
    expect(screen.queryByText(/save/i)).not.toBeInTheDocument();
    expect(screen.getByText(newCourse.title)).toBeInTheDocument();
    expect(screen.getByText(newCourse.description)).toBeInTheDocument();
  });
});
