import { Button } from "@components/ui/button";
import { Spinner } from "@components/ui/spinner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/ui/tabs";
import { FieldGroup, FieldSeparator } from "@components/ui/field";

import GameList from "./components/game-list";
import type { IUseLobbyPageModel } from "./lobby-page.model";

export default function LobbyPageView(methods: IUseLobbyPageModel) {
  const {
    activeTab,
    setActiveTab,
    isCreatingGame,
    isJoiningGame,
    createGame,
    joinGameForm,
    isConnected,
  } = methods;

  return (
    <div className="flex w-full flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-120">
        <CardHeader>
          <CardTitle>Chess with Websocket</CardTitle>
          <CardDescription>
            Create a new game or join an existing game and play with your
            friends
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-2">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="w-full">
              <TabsTrigger value="create-game">Create new game</TabsTrigger>
              <TabsTrigger value="join-game">Join game</TabsTrigger>
            </TabsList>
            <TabsContent value="create-game" className="mt-2">
              <Button
                variant="default"
                size="lg"
                disabled={isCreatingGame || isJoiningGame || !isConnected}
                onClick={createGame}
                className="w-full"
              >
                {(isCreatingGame || isJoiningGame) && <Spinner />}
                Create new game
              </Button>
            </TabsContent>
            <TabsContent value="join-game" className="mt-2">
              <GameList {...methods} />
              <FieldSeparator className="my-2 *:data-[slot=field-separator-content]:bg-card">
                or
              </FieldSeparator>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  joinGameForm.handleSubmit();
                }}
              >
                <FieldGroup>
                  <joinGameForm.AppField
                    name="gameRoomId"
                    children={(field) => (
                      <field.Input
                        placeholder="Type the game code"
                        disabled={!isConnected}
                      />
                    )}
                  />
                  <Button
                    variant="default"
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={isJoiningGame || !isConnected}
                  >
                    {isJoiningGame && <Spinner />}
                    Join game
                  </Button>
                </FieldGroup>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
