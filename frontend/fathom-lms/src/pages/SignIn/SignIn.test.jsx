import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { waitFor } from "@testing-library/dom";
import { beforeEach } from "vitest";
import axios from "axios";
import { MemoryRouter } from "react-router-dom";
import SignIn from "./SignIn";
import { AuthProvider } from "../../context/AuthContext.jsx";
import { USER_ROLE, USER_STATUS } from "../../constants";

vi.mock("axios", () => import("../../__mocks__/axios.js"));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("SignIn", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  });

  it("redirects to Courses screen on auth success", async () => {
    const user = userEvent.setup();
    const username = "reallyCoolUsername";
    const password = "Password123";

    const fakeResponse = {
      data: {
        status: 200,
        access:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzk2NDMzMjQwLCJpYXQiOjE3OTY0MzI5NDAsImp0aSI6ImY3MDNjYTU5NTMzOTRmOWRhZjE3NmUxZDNmNWFlNWVjIiwidXNlcl9pZCI6IjEifQ.JkRbBi-yuDJ6EqyGgDsslTRifR1fVurKMqdv8YLD0pY",
        refresh: "",
        user: {
          pk: 1,
          username: "admin",
          email: "admin@admin.com",
          first_name: "Andrew",
          last_name: "Amon",
          permissions: [
            "user_create",
            "user_read",
            "user_update",
            "user_delete",
            "user_manage",
            "course_create",
            "course_read",
            "course_update",
            "course_delete",
            "course_enrollment_create",
            "course_enrollment_read",
            "course_enrollment_update",
            "course_enrollment_delete",
          ],
          role: USER_ROLE.ADMIN,
          status: USER_STATUS.ACTIVE,
        },
        access_expiration: "2026-12-05T01:14:00.691476Z",
        refresh_expiration: "2026-12-06T01:09:00.691480Z",
      },
    };

    axios.post.mockResolvedValueOnce(fakeResponse);

    render(
      <AuthProvider>
        <MemoryRouter>
          <SignIn />
        </MemoryRouter>
      </AuthProvider>,
    );

    await screen.findAllByText(/sign in/i);
    const usernameField = screen.getByLabelText(/username/i);
    const passwordField = screen.getByLabelText(/password/i);

    await user.type(usernameField, username);
    await user.type(passwordField, password);
    await user.click(screen.getByText(/submit/i));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith("/api/users/auth/login", {
        username,
        password,
      });
      expect(mockNavigate).toHaveBeenCalledWith("/courses");
    });
  });

  it("handles to Auth failure", async () => {
    const user = userEvent.setup();
    const username = "reallyCoolUsername";
    const password = "Password123";

    const fakeError = Object.assign(
      new Error("Request failed with status code 400"),
      {
        response: {
          status: 400,
          data: {
            non_field_errors: ["Unable to log in with provided credentials."],
          },
        },
      },
    );

    axios.post.mockRejectedValueOnce(fakeError);

    render(
      <AuthProvider>
        <MemoryRouter>
          <SignIn />
        </MemoryRouter>
      </AuthProvider>,
    );

    await screen.findAllByText(/sign in/i);
    const usernameField = screen.getByLabelText(/username/i);
    const passwordField = screen.getByLabelText(/password/i);

    await user.type(usernameField, username);
    await user.type(passwordField, password);
    await user.click(screen.getByText(/submit/i));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith("/api/users/auth/login", {
        username,
        password,
      });
      expect(mockNavigate).not.toHaveBeenCalledWith("/courses");
      expect(
        screen.getByText(/unable to log in with provided credentials/i),
      ).toBeInTheDocument();
    });
  });
});
