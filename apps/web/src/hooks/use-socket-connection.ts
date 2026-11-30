import { useEffect } from "react";

import type { ISocketClient } from "@infra/socket/types";

import { toast } from "@lib/toast";

import type { ISocketConnectionStore } from "@presentation/stores/socket-connection.store";

interface IUseSocketConnectionParams {
  socketClient: ISocketClient;
  socketConnectionStore: ISocketConnectionStore;
}

export const useSocketConnection = ({
  socketClient,
  socketConnectionStore,
}: IUseSocketConnectionParams) => {
  const { setIsConnected } = socketConnectionStore;

  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleConnectError = (error: Error) => toast.error(error.message);

    socketClient.onConnect(handleConnect);
    socketClient.onConnectError(handleConnectError);
    socketClient.onDisconnect(handleDisconnect);

    socketClient.connect();

    return () => {
      socketClient.disconnect();

      socketClient.offConnect(handleConnect);
      socketClient.offConnectError(handleConnectError);
      socketClient.offDisconnect(handleDisconnect);
    };
  }, [socketClient, setIsConnected]);
};
