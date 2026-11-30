import { Navigate, Outlet } from "react-router-dom";

import { useCurrentUser } from "@presentation/stores/current-user.store";

export default function PublicRoute() {
  const { user } = useCurrentUser();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
