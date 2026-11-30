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

import type { IUseRegisterPageModel } from "./register-page.model";

export default function RegisterPageView(methods: IUseRegisterPageModel) {
  const { isRegistering, registerForm } = methods;

  return (
    <div className="flex min-h-screen w-screen items-center justify-center p-4">
      <Card className="w-full max-w-100">
        <CardHeader>
          <CardTitle>Chess with Websocket</CardTitle>
          <CardDescription>Create your account and play with your friends</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-2">
          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault();
              registerForm.handleSubmit();
            }}
          >
            <FieldGroup>
              <registerForm.AppField
                name="nickname"
                children={(field) => (
                  <field.Input
                    placeholder="Type your nickname"
                    autoComplete="username"
                    disabled={isRegistering}
                  />
                )}
              />
              <registerForm.AppField
                name="password"
                children={(field) => (
                  <field.Input
                    type="password"
                    placeholder="Type your password"
                    autoComplete="new-password"
                    disabled={isRegistering}
                  />
                )}
              />
              <registerForm.AppField
                name="passwordConfirmation"
                children={(field) => (
                  <field.Input
                    type="password"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    disabled={isRegistering}
                  />
                )}
              />
              <Button
                variant="default"
                size="lg"
                disabled={isRegistering}
                type="submit"
                className="w-full"
              >
                {isRegistering && <Spinner />}
                Sign up
              </Button>
              <FieldDescription>
                Already have an account? <Link to="/login">Log in</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
