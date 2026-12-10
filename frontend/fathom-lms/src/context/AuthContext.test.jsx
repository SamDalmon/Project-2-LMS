import { render, screen } from "@testing-library/react";
import axios from "axios";
import { AuthProvider } from "./AuthContext.jsx";
import { SESSION_HINT_COOKIE } from "../constants";
import { beforeEach } from "vitest";

vi.mock("axios", () => import("../__mocks__/axios.js"));

const EXPIRED_COOKIE_DATE = new Date(0).toUTCString(); // "Thu, 01 Jan 1970 00:00:00 GMT"

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = `${SESSION_HINT_COOKIE}=; expires=${EXPIRED_COOKIE_DATE}; path=/`;
  });

  it("skips the current-user request when there is no session hint", async () => {
    render(
      <AuthProvider>
        <p>App content</p>
      </AuthProvider>,
    );

    expect(await screen.findByText("App content")).toBeInTheDocument();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it("requests the current user when a session hint exists", async () => {
    document.cookie = `${SESSION_HINT_COOKIE}=1; path=/`;
    axios.get.mockResolvedValueOnce({ data: { username: "admin" } });

    render(
      <AuthProvider>
        <p>App content</p>
      </AuthProvider>,
    );

    expect(screen.getByText(/loading user info/i)).toBeInTheDocument();
    expect(await screen.findByText("App content")).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith("/api/users/auth/user", {
      signal: expect.any(AbortSignal),
    });
  });
});
