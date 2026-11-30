import { CreateUserService } from "@data/services/create-user-service";
import { LoginService } from "@data/services/login-service";

import { HTTPClient } from "@infra/http/client";

import { useCurrentUser } from "@presentation/stores/current-user.store";

import { useRegisterPageModel } from "./register-page.model";
import RegisterPageView from "./register-page.view";

const httpClient = new HTTPClient();
const createUserService = new CreateUserService(httpClient);
const loginService = new LoginService(httpClient);

export default function RegisterPageViewModel() {
  const currentUserStore = useCurrentUser();

  const methods = useRegisterPageModel({
    createUserService,
    loginService,
    currentUserStore,
  });

  return <RegisterPageView {...methods} />;
}
