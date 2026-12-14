import { toast } from "sonner";
import { isRequestCanceled } from "@/api/apiClient";
import { DEFAULT_API_ERROR_MESSAGE } from "@/constants";

const resolveMessage = (message, value) =>
  typeof message === "function" ? message(value) : message;

export async function runApiAction(
  action,
  { successMessage, errorMessage = DEFAULT_API_ERROR_MESSAGE, onSuccess } = {},
) {
  let data;

  try {
    data = await action();
  } catch (error) {
    if (isRequestCanceled(error)) {
      return { ok: false, error, canceled: true };
    }

    const message = resolveMessage(errorMessage, error);
    console.error(message, error);
    toast.error(message);
    return { ok: false, error };
  }

  onSuccess?.(data);

  if (successMessage) {
    toast.success(resolveMessage(successMessage, data));
  }

  return { ok: true, data };
}
