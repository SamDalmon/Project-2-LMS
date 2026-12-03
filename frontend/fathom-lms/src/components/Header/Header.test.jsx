import { screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import {
  renderWithAuth,
  adminUser,
  teacherUser,
  studentUser,
} from "../../test/test-utils";
import Header from "./Header";
import { APP_NAME } from "../../constants";

describe("Header", () => {
  it("renders Header for courses screen", () => {
    const user = studentUser;

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<Header />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user, isAuthenticated: true } },
    );
    expect(screen.getByText(APP_NAME)).toBeInTheDocument();
    expect(screen.getByAltText(/fathom logo/i)).toBeInTheDocument();
    expect(
      screen.getByText(`${user.first_name} ${user.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(user.role)).toBeInTheDocument();
  });

  it("renders Header for courses screen with pending teacher", () => {
    const user = {
      ...teacherUser,
      status: "PENDING",
    };

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<Header />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user, isAuthenticated: true } },
    );
    expect(screen.getByText(APP_NAME)).toBeInTheDocument();
    expect(screen.getByAltText(/fathom logo/i)).toBeInTheDocument();
    expect(
      screen.getByText(`${user.first_name} ${user.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(user.role)).toBeInTheDocument();
    expect(
      screen.getByText(/your account has not been activated/i),
    ).toBeInTheDocument();
  });

  it("renders Header for user management screen", () => {
    const user = adminUser;

    renderWithAuth(
      <MemoryRouter initialEntries={["/user-management"]}>
        <Routes>
          <Route path="/user-management" element={<Header />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user, isAuthenticated: true } },
    );
    expect(screen.getByText(APP_NAME)).toBeInTheDocument();
    expect(screen.getByAltText(/fathom logo/i)).toBeInTheDocument();
    expect(
      screen.getByText(`${user.first_name} ${user.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(user.role)).toBeInTheDocument();
    expect(screen.getByText(/< back/i)).toBeInTheDocument();
  });

  it("renders Header for user management screen", () => {
    const user = adminUser;

    renderWithAuth(
      <MemoryRouter initialEntries={["/courses"]}>
        <Routes>
          <Route path="/courses" element={<Header />} />
        </Routes>
      </MemoryRouter>,
      { authValue: { user, isAuthenticated: true } },
    );
    expect(screen.getByText(APP_NAME)).toBeInTheDocument();
    expect(screen.getByAltText(/fathom logo/i)).toBeInTheDocument();
    expect(
      screen.getByText(`${user.first_name} ${user.last_name}`),
    ).toBeInTheDocument();
    expect(screen.getByText(user.role)).toBeInTheDocument();
    expect(screen.getByText(/< back/i)).toBeInTheDocument();
  });
});
