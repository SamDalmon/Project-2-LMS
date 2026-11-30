import { render, screen } from "@testing-library/react";
import CourseTile from "./CourseTile";

describe("CourseTile", () => {
  const title = "This is the Course Title";
  const description = "This is the Course Description";

  it("renders CourseTile for unenrolled student", () => {
    render(
      <CourseTile
        course={{ title, description, is_enrolled: false }}
        canEdit={false}
        canEnroll={true}
        userActive={true}
        isEditing={false}
        setEditingId={null}
        handleCourseEdit={null}
        handleEnroll={null}
        handleUnEnroll={null}
      />,
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.getByText("Enroll")).toBeInTheDocument();
    expect(screen.queryByText("Unenroll")).not.toBeInTheDocument();
  });

  it("renders CourseTile for enrolled student", () => {
    render(
      <CourseTile
        course={{ title, description, is_enrolled: true }}
        canEdit={false}
        canEnroll={true}
        userActive={true}
        isEditing={false}
        setEditingId={null}
        handleCourseEdit={null}
        handleEnroll={null}
        handleUnEnroll={null}
      />,
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.getByText("Unenroll")).toBeInTheDocument();
    expect(screen.queryByText("Enroll")).not.toBeInTheDocument();
  });

  it("renders CourseTile for pending teacher", () => {
    render(
      <CourseTile
        course={{ title, description, is_enrolled: false }}
        canEdit={true}
        canEnroll={false}
        userActive={false}
        isEditing={false}
        setEditingId={null}
        handleCourseEdit={null}
        handleEnroll={null}
        handleUnEnroll={null}
      />,
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
  });

  it("renders CourseTile for active teacher", () => {
    render(
      <CourseTile
        course={{ title, description, is_enrolled: false }}
        canEdit={true}
        canEnroll={false}
        userActive={true}
        isEditing={false}
        setEditingId={null}
        handleCourseEdit={null}
        handleEnroll={null}
        handleUnEnroll={null}
      />,
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });

  it("renders CourseTile for editing teacher", () => {
    render(
      <CourseTile
        course={{ title, description, is_enrolled: false }}
        canEdit={true}
        canEnroll={false}
        userActive={true}
        isEditing={true}
        setEditingId={null}
        handleCourseEdit={null}
        handleEnroll={null}
        handleUnEnroll={null}
      />,
    );

    const titleInput = screen.getByLabelText(/edit title/i);
    const descriptionInput = screen.getByLabelText(/edit description/i);

    expect(titleInput).toHaveValue(title);
    expect(descriptionInput).toHaveValue(description);
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
  });
});
