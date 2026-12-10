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
        onEdit={null}
        onEnroll={null}
        onUnenroll={null}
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
        onEdit={null}
        onEnroll={null}
        onUnenroll={null}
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
        canEdit={false}
        canEnroll={false}
        onEdit={null}
        onEnroll={null}
        onUnenroll={null}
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
        onEdit={null}
        onEnroll={null}
        onUnenroll={null}
      />,
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
    expect(screen.getByText("Edit")).toBeInTheDocument();
  });
});
