import apiClient, { logResponse, isClientError } from "./apiClient";
import { toast } from "sonner";

const prefix = "/api/users/auth";

export const authApi = {
  signIn: async (username, password) => {
    const data = { username, password };
    let loadingToast = toast.loading("Signing In...");
    try {
      const response = await apiClient.post(`${prefix}/login`, data);
      logResponse(response);
      return response.data;
    } catch (error) {
      if (isClientError(error)) {
        if (error.response?.data) {
          return error.response.data;
        }
      }
      toast.error(`Unexpected Error while Signing in`);
      console.error(`Unexpected error: ${JSON.stringify(error)}`);
      return null;
    } finally {
      toast.dismiss(loadingToast);
    }
  },

  signOut: async () => {
    try {
      const response = await apiClient.post(`${prefix}/logout`);
      logResponse(response);
      toast.success(`Sign out successful`);
      return true;
    } catch (error) {
      toast.error(`Unexpected Error while Signing out`);
      console.error(`Unexpected error: ${JSON.stringify(error)}`);
      return false;
    }
  },

  studentSignUp: async (signUpFields) => {
    const data = {
      ...signUpFields,
      password1: signUpFields.password,
      password2: signUpFields.password,
    };
    let loadingToast = toast.loading("Signing Up...");
    try {
      const response = await apiClient.post(
        `${prefix}/registration/student`,
        data,
      );
      logResponse(response);
      return response.data;
    } catch (error) {
      if (isClientError(error)) {
        if (error.response?.data) {
          return error.response.data;
        }
      }
      console.error(`Unexpected error: ${JSON.stringify(error)}`);
      toast.error(`Unexpected Error while Signing up for Student`);
      return null;
    } finally {
      toast.dismiss(loadingToast);
    }
  },

  teacherSignUp: async (signUpFields) => {
    const data = {
      ...signUpFields,
      password1: signUpFields.password,
      password2: signUpFields.password,
    };
    let loadingToast = toast.loading("Signing Up...");
    try {
      const response = await apiClient.post(
        `${prefix}/registration/teacher`,
        data,
      );
      logResponse(response);
      return response.data;
    } catch (error) {
      if (isClientError(error)) {
        if (error.response?.data) {
          return error.response.data;
        }
      }
      console.error(`Unexpected error: ${JSON.stringify(error)}`);
      toast.error(`Unexpected Error while Signing up for Teacher`);
      return null;
    } finally {
      toast.dismiss(loadingToast);
    }
  },

  getCurrentUser: async (signal) => {
    const response = await apiClient.get(`${prefix}/user`, { signal });
    logResponse(response);

    return response.data;
  },
};
