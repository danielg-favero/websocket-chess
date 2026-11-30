import { LogoutService } from "@data/services/logout-service";

import { HTTPClient } from "@infra/http/client";

import { clearSession } from "@presentation/stores/clear-session";
import { useCurrentUser } from "@presentation/stores/current-user.store";

import { useHeaderModel } from "./header.model";
import HeaderView from "./header.view";

const httpClient = new HTTPClient();
const logoutService = new LogoutService(httpClient);

export default function HeaderViewModel() {
  const currentUserStore = useCurrentUser();

  const methods = useHeaderModel({
    logoutService,
    currentUserStore,
    clearSession,
  });

  return <HeaderView {...methods} />;
}
