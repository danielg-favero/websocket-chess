import { LoginService } from "@data/services/login-service";

import { HTTPClient } from "@infra/http/client";

import { useCurrentUser } from "@presentation/stores/current-user.store";

import { useLoginPageModel } from "./login-page.model";
import LoginPageView from "./login-page.view";

const httpClient = new HTTPClient();
const loginService = new LoginService(httpClient);

export default function LoginPageViewModel() {
  const currentUserStore = useCurrentUser();

  const methods = useLoginPageModel({
    loginService,
    currentUserStore,
  });

  return <LoginPageView {...methods} />;
}
