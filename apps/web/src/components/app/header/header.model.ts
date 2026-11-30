import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { ILogoutService } from "@data/services/logout-service.types";

import type { ICurrentUserStore } from "@presentation/stores/current-user.store";

import { HEADER_KEYS } from "./header.keys";

interface IUseHeaderModelParams {
  logoutService: ILogoutService;
  currentUserStore: ICurrentUserStore;
  clearSession: VoidFunction;
}

export const useHeaderModel = ({
  logoutService,
  currentUserStore,
  clearSession,
}: IUseHeaderModelParams) => {
  const queryClient = useQueryClient();

  const { mutate: logout, isPending: isLoggingOut } = useMutation({
    mutationKey: HEADER_KEYS.LOGOUT,
    onSuccess: () => {
      clearSession();
      queryClient.clear();
    },
    mutationFn: () => logoutService.execute(),
  });

  return {
    user: currentUserStore.user,
    isLoggingOut,
    logout: () => logout(),
  };
};

export type IUseHeaderModel = ReturnType<typeof useHeaderModel>;
