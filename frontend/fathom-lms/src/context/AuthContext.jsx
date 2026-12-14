import { useState, useEffect, useCallback, useRef } from "react";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/authApi";
import { getFieldErrors, isRequestCanceled } from "../api/apiClient";
import { hasSessionHint } from "../api/sessionHint";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasSessionHint);

  const runAuthRequest = async (request) => {
    try {
      const response = await request();
      setUser(response.user);
      return { success: true };
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) {
        return { success: false, error: fieldErrors };
      }
      throw error;
    }
  };

  const login = useCallback(async ({ username, password }) => {
    return runAuthRequest(() => authApi.signIn(username, password));
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const teacherSignUp = useCallback(async (signUpFields) => {
    return runAuthRequest(() => authApi.teacherSignUp(signUpFields));
  }, []);

  const studentSignUp = useCallback(async (signUpFields) => {
    return runAuthRequest(() => authApi.studentSignUp(signUpFields));
  }, []);

  const requestCurrentUser = useCallback(
    (signal) => authApi.getCurrentUser(signal),
    [],
  );

  const latestRequest = useRef(0);

  const fetchUser = useCallback(
    async (signal) => {
      const requestId = ++latestRequest.current;

      try {
        const data = await requestCurrentUser(signal);

        if (requestId === latestRequest.current) {
          setUser(data);
        }

        return data;
      } catch (error) {
        if (requestId === latestRequest.current && !isRequestCanceled(error)) {
          if (error?.response?.status === 401) {
            setUser(null);
          } else {
            console.error("Getting user info failed:", error);
          }
        }

        return null;
      }
    },
    [requestCurrentUser],
  );

  useEffect(() => {
    if (!hasSessionHint()) {
      return;
    }
    const controller = new AbortController();
    let active = true;
    const requestId = ++latestRequest.current;

    requestCurrentUser(controller.signal)
      .then((data) => {
        if (active && requestId === latestRequest.current) {
          setUser(data);
        }
      })
      .catch((error) => {
        if (
          !active ||
          requestId !== latestRequest.current ||
          isRequestCanceled(error)
        ) {
          return;
        }

        if (error?.response?.status === 401) {
          setUser(null);
        } else {
          console.error("Getting user info failed:", error);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestCurrentUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        teacherSignUp,
        studentSignUp,
        fetchCurrentUser: fetchUser,
        logout,
        loading,
      }}
    >
      {!loading ? children : <h2>Loading User Info...</h2>}
    </AuthContext.Provider>
  );
}
