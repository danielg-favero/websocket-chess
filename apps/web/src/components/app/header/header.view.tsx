import { CaretDownIcon, SignOutIcon, UserIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";

import type { IUseHeaderModel } from "./header.model";

export default function HeaderView({
  user,
  isLoggingOut,
  logout,
}: IUseHeaderModel) {
  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 flex h-12 w-full shrink-0 items-center justify-between gap-4 border-b bg-background px-4">
      <Link to="/" className="truncate text-sm font-medium">
        Chess with Websocket
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="max-w-1/2 shrink">
            <UserIcon />
            <span className="truncate">{user.nickname}</span>
            <CaretDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-w-[calc(100vw-1rem)]">
          <DropdownMenuLabel>
            <p className="truncate font-medium text-foreground">
              {user.nickname}
            </p>
            <p className="break-all">ID: {user.id}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onSelect={logout}
          >
            <SignOutIcon />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
