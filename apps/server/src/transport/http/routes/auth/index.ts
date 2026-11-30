import { Router } from "express";

import { createUserRoute } from "./create-user.route";
import { loginRoute } from "./login.route";
import { logoutRoute } from "./logout.route";
import { meRoute } from "./me.route";

export const authRoutes = Router();

authRoutes.use("/auth", createUserRoute, loginRoute, logoutRoute, meRoute);
