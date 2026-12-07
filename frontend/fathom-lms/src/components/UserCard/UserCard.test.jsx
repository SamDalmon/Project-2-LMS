import { render, screen } from "@testing-library/react";
import UserCard from "./UserCard";

describe("UserCard", () => {
  //Roles
  const STUDENT = "student";
  const TEACHER = "teacher";
  const ADMIN = "admin";

  //Status Values
  const ACTIVE = "ACTIVE";
  const PENDING = "PENDING";
  const REJECTED = "REJECTED";

  //Buttons
  const APPROVE = "approve";
  const REJECT = "reject";
  const EDIT = "edit";

  //Constants
  const YOU = "you";

  const createUser = (role = STUDENT, status = ACTIVE) => {
    return {
      username: "TestUsername",
      email: "test@email.com",
      first_name: "John",
      last_name: "Doe",
      role,
      status,
    };
  };

  it("renders UserCard for Student", () => {
    const student = createUser(STUDENT, ACTIVE);
    render(
      <UserCard
        user={student}
        setEditingId={null}
        handleApprove={null}
        handleReject={null}
        isCurrentUser={false}
      />,
    );

    const accountIcon = screen.getByTestId("AccountCircleIcon");

    expect(screen.getByText(student.username)).toBeInTheDocument();
    expect(screen.getByText(student.email)).toBeInTheDocument();
    expect(
      screen.getByText(`${student.first_name} ${student.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(student.email)).toBeInTheDocument();
    expect(screen.getByText(STUDENT)).toBeInTheDocument();
    expect(accountIcon).toHaveStyle("border-color: #59ff59");
    expect(screen.queryByText(RegExp(YOU, "i"))).not.toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
  });

  it("renders UserCard for Pending Teacher", () => {
    const teacher = createUser(TEACHER, PENDING);
    render(
      <UserCard
        user={teacher}
        setEditingId={null}
        handleApprove={null}
        handleReject={null}
        isCurrentUser={null}
      />,
    );

    const accountIcon = screen.getByTestId("AccountCircleIcon");

    expect(screen.getByText(teacher.username)).toBeInTheDocument();
    expect(screen.getByText(teacher.email)).toBeInTheDocument();
    expect(
      screen.getByText(`${teacher.first_name} ${teacher.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(teacher.email)).toBeInTheDocument();
    expect(screen.getByText(TEACHER)).toBeInTheDocument();
    expect(accountIcon).toHaveStyle("border-color: #f7e300");
    expect(screen.getByText(RegExp(APPROVE, "i"))).toBeInTheDocument();
    expect(screen.getByText(RegExp(REJECT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(EDIT, "i"))).not.toBeInTheDocument();
  });

  it("renders UserCard for Rejected Teacher", () => {
    const teacher = createUser(TEACHER, REJECTED);
    render(
      <UserCard
        user={teacher}
        setEditingId={null}
        handleApprove={null}
        handleReject={null}
        isCurrentUser={null}
      />,
    );

    const accountIcon = screen.getByTestId("AccountCircleIcon");

    expect(screen.getByText(teacher.username)).toBeInTheDocument();
    expect(screen.getByText(teacher.email)).toBeInTheDocument();
    expect(
      screen.getByText(`${teacher.first_name} ${teacher.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(teacher.email)).toBeInTheDocument();
    expect(screen.getByText(TEACHER)).toBeInTheDocument();
    expect(accountIcon).toHaveStyle("border-color: #ff1c1c");
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
  });

  it("renders UserCard for Current User", () => {
    const admin = createUser(ADMIN, ACTIVE);
    render(
      <UserCard
        user={admin}
        setEditingId={null}
        handleApprove={null}
        handleReject={null}
        isCurrentUser={true}
      />,
    );

    const accountIcon = screen.getByTestId("AccountCircleIcon");

    expect(screen.getByText(admin.username)).toBeInTheDocument();
    expect(screen.getByText(admin.email)).toBeInTheDocument();
    expect(
      screen.getByText(`${admin.first_name} ${admin.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(admin.email)).toBeInTheDocument();
    expect(screen.getByText(ADMIN)).toBeInTheDocument();
    expect(accountIcon).toHaveStyle("border-color: #59ff59");
    expect(screen.getByText(RegExp(YOU, "i"))).toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
  });
});
