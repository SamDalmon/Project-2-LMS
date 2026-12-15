export const USER_STATUS = Object.freeze({
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  REJECTED: "REJECTED",
});

export const USER_ROLE = Object.freeze({
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin",
});

// Must match the max_length of Django's AbstractUser fields, which
// CustomUser in backend/users/models.py inherits
export const USER_FIELD_MAX_LENGTH = Object.freeze({
  username: 150,
  email: 254,
  first_name: 150,
  last_name: 150,
});
