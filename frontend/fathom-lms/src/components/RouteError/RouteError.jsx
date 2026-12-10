import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : (error?.message ?? String(error));

  return (
    <div role="alert">
      <h3>Something went wrong: </h3>
      <pre>{message}</pre>
      <Link to="/sign-in" replace>
        Back to Sign In
      </Link>
    </div>
  );
}
