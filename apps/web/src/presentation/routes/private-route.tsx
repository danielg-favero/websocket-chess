import { Navigate, Outlet } from "react-router-dom";

import { useSocketConnection } from "@hooks/use-socket-connection";

import { socketClient } from "@infra/socket/instance";

import Header from "@components/app/header/header";
import { useCurrentUser } from "@presentation/stores/current-user.store";
import { useSocketConnectionStore } from "@presentation/stores/socket-connection.store";

function AuthenticatedLayout() {
  const socketConnectionStore = useSocketConnectionStore();

  useSocketConnection({
    socketClient,
    socketConnectionStore,
  });

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <Outlet />
    </div>
  );
}

export default function PrivateRoute() {
  const { user } = useCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AuthenticatedLayout key={user.id} />;
}
