import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { Toaster } from "@components/ui/sonner";

import { ApiError } from "@domain/errors/http/api-error";
import { ErrorCodes } from "@domain/errors/codes";

import { toast } from "@lib/toast";

import AppRouter from "@presentation/routes/app-router";
import { clearSession } from "@presentation/stores/clear-session";

import "./index.css";

const handleUnauthorized = (error: Error) => {
  if (error instanceof ApiError && error.code === ErrorCodes.UNAUTHORIZED) {
    clearSession();
  }
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: handleUnauthorized,
  }),
  mutationCache: new MutationCache({
    onError: handleUnauthorized,
  }),
  defaultOptions: {
    mutations: {
      onError: (error) => {
        toast.error(error.message);
      },
    },
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
