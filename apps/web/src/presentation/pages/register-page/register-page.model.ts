import { useMutation } from "@tanstack/react-query";

import type {
  CreateUserPayload,
  ICreateUserService,
} from "@data/services/create-user-service.types";
import type {
  ILoginService,
  LoginPayload,
} from "@data/services/login-service.types";

import { useAppForm } from "@hooks/use-field-context";

import type { ICurrentUserStore } from "@presentation/stores/current-user.store";

import { REGISTER_PAGE_KEYS } from "./register-page.keys";
import { registerSchema } from "./register-page.schemas";

interface IUseRegisterPageModelParams {
  createUserService: ICreateUserService;
  loginService: ILoginService;
  currentUserStore: ICurrentUserStore;
}

export const useRegisterPageModel = ({
  createUserService,
  loginService,
  currentUserStore,
}: IUseRegisterPageModelParams) => {
  const { mutate: login, isPending: isLoggingIn } = useMutation({
    mutationKey: REGISTER_PAGE_KEYS.LOGIN,
    onSuccess: (user) => {
      currentUserStore.setUser(user);
    },
    mutationFn: (payload: LoginPayload) => loginService.execute(payload),
  });

  const { mutate: createUser, isPending: isCreatingUser } = useMutation({
    mutationKey: REGISTER_PAGE_KEYS.CREATE_USER,
    onSuccess: (_user, { nickname, password }) => {
      login({ nickname, password });
    },
    mutationFn: (payload: CreateUserPayload) =>
      createUserService.execute(payload),
  });

  const registerForm = useAppForm({
    defaultValues: {
      nickname: "",
      password: "",
      passwordConfirmation: "",
    },
    validators: {
      onSubmit: registerSchema,
    },
    onSubmit: ({ value }) => {
      createUser({ nickname: value.nickname, password: value.password });
    },
  });

  return {
    isRegistering: isCreatingUser || isLoggingIn,
    registerForm,
  };
};

export type IUseRegisterPageModel = ReturnType<typeof useRegisterPageModel>;
