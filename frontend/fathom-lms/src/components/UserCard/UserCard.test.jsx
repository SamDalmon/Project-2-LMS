import { render, screen } from "@testing-library/react";
import UserCard from "./UserCard";
import styles from "./UserCard.module.css";
import { USER_ROLE, USER_STATUS } from "../../constants";

describe("UserCard", () => {
  //Buttons
  const APPROVE = "approve";
  const REJECT = "reject";
  const EDIT = "edit";

  //Constants
  const YOU = "you";

  const createUser = (
    role = USER_ROLE.STUDENT,
    status = USER_STATUS.ACTIVE,
  ) => {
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
    const student = createUser(USER_ROLE.STUDENT, USER_STATUS.ACTIVE);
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
    expect(screen.getByText(USER_ROLE.STUDENT)).toBeInTheDocument();
    expect(accountIcon).toHaveClass(styles.statusActive);
    expect(screen.queryByText(RegExp(YOU, "i"))).not.toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
  });

  it("renders UserCard for Pending Teacher", () => {
    const teacher = createUser(USER_ROLE.TEACHER, USER_STATUS.PENDING);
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
    expect(screen.getByText(USER_ROLE.TEACHER)).toBeInTheDocument();
    expect(accountIcon).toHaveClass(styles.statusPending);
    expect(screen.getByText(RegExp(APPROVE, "i"))).toBeInTheDocument();
    expect(screen.getByText(RegExp(REJECT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(EDIT, "i"))).not.toBeInTheDocument();
  });

  it("renders UserCard for Rejected Teacher", () => {
    const teacher = createUser(USER_ROLE.TEACHER, USER_STATUS.REJECTED);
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
    expect(screen.getByText(USER_ROLE.TEACHER)).toBeInTheDocument();
    expect(accountIcon).toHaveClass(styles.statusRejected);
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
  });

  it("renders UserCard for Current User", () => {
    const admin = createUser(USER_ROLE.ADMIN, USER_STATUS.ACTIVE);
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
    expect(screen.getByText(USER_ROLE.ADMIN)).toBeInTheDocument();
    expect(accountIcon).toHaveClass(styles.statusActive);
    expect(screen.getByText(RegExp(YOU, "i"))).toBeInTheDocument();
    expect(screen.getByText(RegExp(EDIT, "i"))).toBeInTheDocument();
    expect(screen.queryByText(RegExp(APPROVE, "i"))).not.toBeInTheDocument();
    expect(screen.queryByText(RegExp(REJECT, "i"))).not.toBeInTheDocument();
  });
});
