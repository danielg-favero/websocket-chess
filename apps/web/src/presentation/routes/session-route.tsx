import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";

import { Spinner } from "@components/ui/spinner";

import { GetCurrentUserService } from "@data/services/get-current-user-service";

import { HTTPClient } from "@infra/http/client";

import { useCurrentUser } from "@presentation/stores/current-user.store";

import { SESSION_ROUTE_KEYS } from "./session-route.keys";

const httpClient = new HTTPClient();
const getCurrentUserService = new GetCurrentUserService(httpClient);

export default function SessionRoute() {
  const { isLoaded, setUser } = useCurrentUser();

  const { data: user, isPending } = useQuery({
    queryKey: SESSION_ROUTE_KEYS.GET_CURRENT_USER,
    queryFn: () => getCurrentUserService.execute(),
    enabled: !isLoaded,
    retry: false,
  });

  useEffect(() => {
    if (isLoaded || isPending) return;

    setUser(user ?? null);
  }, [isLoaded, isPending, user, setUser]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen w-screen items-center justify-center p-4">
        <Spinner />
      </div>
    );
  }

  return <Outlet />;
}
