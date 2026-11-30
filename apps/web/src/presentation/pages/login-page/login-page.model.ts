import { useMutation } from "@tanstack/react-query";

import type {
  ILoginService,
  LoginPayload,
} from "@data/services/login-service.types";

import { useAppForm } from "@hooks/use-field-context";

import type { ICurrentUserStore } from "@presentation/stores/current-user.store";

import { LOGIN_PAGE_KEYS } from "./login-page.keys";
import { loginSchema } from "./login-page.schemas";

interface IUseLoginPageModelParams {
  loginService: ILoginService;
  currentUserStore: ICurrentUserStore;
}

export const useLoginPageModel = ({
  loginService,
  currentUserStore,
}: IUseLoginPageModelParams) => {
  const { mutate: login, isPending: isLoggingIn } = useMutation({
    mutationKey: LOGIN_PAGE_KEYS.LOGIN,
    onSuccess: (user) => {
      currentUserStore.setUser(user);
    },
    mutationFn: (payload: LoginPayload) => loginService.execute(payload),
  });

  const loginForm = useAppForm({
    defaultValues: {
      nickname: "",
      password: "",
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: ({ value }) => {
      login(value);
    },
  });

  return {
    isLoggingIn,
    loginForm,
  };
};

export type IUseLoginPageModel = ReturnType<typeof useLoginPageModel>;
