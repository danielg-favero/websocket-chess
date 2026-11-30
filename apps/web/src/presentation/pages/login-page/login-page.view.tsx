import { Link } from "react-router-dom";

import { Button } from "@components/ui/button";
import { Spinner } from "@components/ui/spinner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import { FieldDescription, FieldGroup } from "@components/ui/field";

import type { IUseLoginPageModel } from "./login-page.model";

export default function LoginPageView(methods: IUseLoginPageModel) {
  const { isLoggingIn, loginForm } = methods;

  return (
    <div className="flex min-h-screen w-screen items-center justify-center p-4">
      <Card className="w-full max-w-100">
        <CardHeader>
          <CardTitle>Chess with Websocket</CardTitle>
          <CardDescription>Log in to create or join a game</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-2">
          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault();
              loginForm.handleSubmit();
            }}
          >
            <FieldGroup>
              <loginForm.AppField
                name="nickname"
                children={(field) => (
                  <field.Input
                    placeholder="Type your nickname"
                    autoComplete="username"
                    disabled={isLoggingIn}
                  />
                )}
              />
              <loginForm.AppField
                name="password"
                children={(field) => (
                  <field.Input
                    type="password"
                    placeholder="Type your password"
                    autoComplete="current-password"
                    disabled={isLoggingIn}
                  />
                )}
              />
              <Button
                variant="default"
                size="lg"
                disabled={isLoggingIn}
                type="submit"
                className="w-full"
              >
                {isLoggingIn && <Spinner />}
                Log in
              </Button>
              <FieldDescription>
                Don&apos;t have an account? <Link to="/register">Sign up</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
