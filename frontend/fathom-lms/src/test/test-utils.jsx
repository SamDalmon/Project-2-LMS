import { render } from "@testing-library/react";
import { AuthContext } from "../context/AuthContext";
import { USER_ROLE, USER_STATUS } from "../constants";

const baseUser = {
  pk: 1,
  username: "baseUser",
  email: "base@user.com",
  first_name: "Basement",
  last_name: "Cat",
  permissions: [],
  role: "",
  status: USER_STATUS.ACTIVE,
};

const adminPermissions = [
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
];
const teacherPermissions = [
  "user_read",
  "course_create",
  "course_read",
  "course_update",
  "course_delete",
  "course_enrollment_read",
  "course_enrollment_create",
  "course_enrollment_delete",
];
const studentPermissions = [
  "course_read",
  "course_enroll",
  "course_un-enroll",
  "course_enrollment_read",
];

export const adminUser = {
  ...baseUser,
  role: USER_ROLE.ADMIN,
  permissions: adminPermissions,
};
export const teacherUser = {
  ...baseUser,
  role: USER_ROLE.TEACHER,
  permissions: teacherPermissions,
};
export const studentUser = {
  ...baseUser,
  role: USER_ROLE.STUDENT,
  permissions: studentPermissions,
};

const defaultAuthValue = {
  user: null,
  isAuthenticated: true,
  login: vi.fn(),
  teacherSignUp: vi.fn(),
  studentSignUp: vi.fn(),
  fetchCurrentUser: vi.fn(),
  logout: vi.fn(),
};

export function renderWithAuth(content, { authValue, ...renderOptions } = {}) {
  const value = { ...defaultAuthValue, ...authValue };

  return render(
    <AuthContext.Provider value={value}>{content}</AuthContext.Provider>,
    renderOptions,
  );
}
