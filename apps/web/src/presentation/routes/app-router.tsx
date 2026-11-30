import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LobbyPage from "@presentation/pages/lobby-page/lobby-page.page";
import GamePage from "@presentation/pages/game-page/game-page.page";
import LoginPage from "@presentation/pages/login-page/login-page.page";
import RegisterPage from "@presentation/pages/register-page/register-page.page";

import PrivateRoute from "./private-route";
import PublicRoute from "./public-route";
import SessionRoute from "./session-route";

export default function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route element={<SessionRoute />}>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<LobbyPage />} />
            <Route path="/game/:gameRoomId" element={<GamePage />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}
