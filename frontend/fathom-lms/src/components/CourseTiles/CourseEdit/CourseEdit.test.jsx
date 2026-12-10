import { render, screen } from "@testing-library/react";
import CourseEdit from "./CourseEdit";

describe("CourseEdit", () => {
  it("renders CourseEdit for editing teacher", () => {
    const id = 1;
    const title = "This is the Course Title";
    const description = "This is the Course Description";

    render(
      <CourseEdit
        initialCourse={{ id, title, description, is_enrolled: false }}
        onSave={null}
        onCancel={null}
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
