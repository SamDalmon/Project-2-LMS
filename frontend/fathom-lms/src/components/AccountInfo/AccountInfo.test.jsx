import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { renderWithAuth, adminUser, studentUser } from "../../test/test-utils";
import AccountInfo from "./AccountInfo";

describe("AccountInfo", () => {
  it("renders AccountInfo", () => {
    const user = studentUser;

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<AccountInfo />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user } },
    );

    const accountIcon = screen.getByTestId("AccountCircleIcon");

    expect(
      screen.getByText(`${user.first_name} ${user.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(user.role)).toBeInTheDocument();
    expect(accountIcon).toBeInTheDocument();
  });

  it("renders options for students", async () => {
    const user = studentUser;
    const virtualUser = userEvent.setup();

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<AccountInfo />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user } },
    );
    const infoContainer = screen.getByLabelText(/account options/i);
    expect(screen.queryByTestId("user-menu")).not.toBeInTheDocument();

    await virtualUser.click(infoContainer);

    expect(screen.getByTestId("user-menu")).toBeInTheDocument();
    expect(screen.getByText(/sign out/i)).toBeInTheDocument();
    expect(screen.queryByText(/courses/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/user management/i)).not.toBeInTheDocument();
  });

  it("renders options for Admins on Courses page", async () => {
    const user = adminUser;
    const virtualUser = userEvent.setup();

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<AccountInfo />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user } },
    );
    const infoContainer = screen.getByLabelText(/account options/i);
    expect(screen.queryByTestId("user-menu")).not.toBeInTheDocument();

    await virtualUser.click(infoContainer);

    expect(screen.getByTestId("user-menu")).toBeInTheDocument();
    expect(screen.getByText(/sign out/i)).toBeInTheDocument();
    expect(screen.getByText(/user management/i)).toBeInTheDocument();
    expect(screen.queryByText(/courses/i)).not.toBeInTheDocument();
  });

  it("renders options for Admins on User Management page", async () => {
    const user = adminUser;
    const virtualUser = userEvent.setup();

    renderWithAuth(
      <MemoryRouter initialEntries={["/user-management"]}>
        <Routes>
          <Route path="/user-management" element={<AccountInfo />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user } },
    );
    const infoContainer = screen.getByLabelText(/account options/i);
    expect(screen.queryByTestId("user-menu")).not.toBeInTheDocument();

    await virtualUser.click(infoContainer);

    expect(screen.getByTestId("user-menu")).toBeInTheDocument();
    expect(screen.getByText(/sign out/i)).toBeInTheDocument();
    expect(screen.getByText(/courses/i)).toBeInTheDocument();
    expect(screen.queryByText(/user management/i)).not.toBeInTheDocument();
  });
});
