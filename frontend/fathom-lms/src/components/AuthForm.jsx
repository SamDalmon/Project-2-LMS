import TextField from "@mui/material/TextField";
import { USER_FIELD_MAX_LENGTH } from "@/constants";

export default function AuthForm({
  authFields,
  setAuthFields,
  formErrors,
  setFormErrors,
  isPending = false,
}) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setAuthFields({ ...authFields, [name]: value });

    if (value.trim()) {
      setFormErrors({ ...formErrors, [name]: false });
    }
  };

  return (
    <>
      <TextField
        name="username"
        id="username"
        label="Username *"
        variant="outlined"
        value={authFields.username}
        onChange={handleChange}
        error={formErrors.username}
        disabled={isPending}
        slotProps={{
          htmlInput: { maxLength: USER_FIELD_MAX_LENGTH.username },
        }}
      />
      <TextField
        name="password"
        id="password"
        label="Password *"
        variant="outlined"
        type="password"
        value={authFields.password}
        onChange={handleChange}
        error={formErrors.password}
        disabled={isPending}
      />
    </>
  );
}
