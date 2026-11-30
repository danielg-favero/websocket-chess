import { Router } from "express";

import { createUserRoute } from "./create-user.route";
import { loginRoute } from "./login.route";

export const authRoutes = Router();

authRoutes.use("/auth", createUserRoute, loginRoute);
