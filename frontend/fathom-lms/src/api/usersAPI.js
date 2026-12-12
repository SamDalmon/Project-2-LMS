import apiClient, { logResponse } from "./apiClient";

const prefix = "/api/users/";

export const usersApi = {
  getAllUsers: async (signal) => {
    const response = await apiClient.get(prefix, { signal });
    logResponse(response);

    return response.data;
  },

  approveUser: async (user) => {
    const response = await apiClient.post(`${prefix}${user.pk}/approve/`);
    logResponse(response);

    return response.data;
  },

  rejectUser: async (user) => {
    const response = await apiClient.post(`${prefix}${user.pk}/reject/`);
    logResponse(response);

    return response.data;
  },

  updateUser: async (updatedUser) => {
    const response = await apiClient.put(
      `${prefix}${updatedUser.pk}/`,
      updatedUser,
    );
    logResponse(response);

    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await apiClient.delete(`${prefix}${userId}/`);
    logResponse(response);

    return response.data;
  },
};
