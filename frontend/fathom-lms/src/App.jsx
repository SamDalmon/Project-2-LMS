import {
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  Navigate,
} from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import Root from "./components/Root";
import RouteError from "./components/RouteError/RouteError";
import SignIn from "./pages/SignIn/SignIn";
import StudentSignUp from "./pages/StudentSignUp/StudentSignUp";
import TeacherSignUp from "./pages/TeacherSignUp/TeacherSignUp";
import Courses from "./pages/Courses/Courses";
import UserManagement from "./pages/UserManagement/UserManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import { Toaster } from "sonner";

function ErrorFallBack({ error, resetErrorBoundary }) {
  return (
    <div role="alert">
      <h3>Something went wrong:</h3>
      <pre>{error?.message ?? String(error)}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Root />} errorElement={<RouteError />}>
      <Route errorElement={<RouteError />}>
        <Route index element={<Navigate to="sign-in" />} />
        <Route element={<PublicRoute />}>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/student-sign-up" element={<StudentSignUp />} />
          <Route path="/teacher-sign-up" element={<TeacherSignUp />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/courses" element={<Courses />} />
          <Route element={<ProtectedRoute requiredPermissions="user_manage" />}>
            <Route path="/user-management" element={<UserManagement />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Route>
    </Route>,
  ),
);

function App() {
  return (
    <>
      <ErrorBoundary
        FallbackComponent={ErrorFallBack}
        onReset={() => {
          router.navigate("/", { replace: true });
        }}
      >
        <RouterProvider router={router} />
      </ErrorBoundary>
      <ErrorBoundary
        fallback={null}
        onError={(err) => console.error("Toast error: ", err)}
      >
        <Toaster richColors />
      </ErrorBoundary>
    </>
  );
}

export default App;
