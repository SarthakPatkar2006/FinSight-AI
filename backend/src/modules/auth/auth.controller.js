import { env } from "../../config/env.js";
import * as authService from "./auth.service.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

const refreshCookie = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
  maxAge: env.refreshTokenDays * 24 * 60 * 60 * 1000,
};

function sendSession(res, session, statusCode = 200) {
  res.status(statusCode).cookie("refreshToken", session.refreshToken, refreshCookie).json({
    user: session.user,
    accessToken: session.accessToken,
  });
}

export async function register(req, res) {
  const session = await authService.register(registerSchema.parse(req.body));
  sendSession(res, session, 201);
}

export async function login(req, res) {
  const session = await authService.login(loginSchema.parse(req.body));
  sendSession(res, session);
}

export async function refresh(req, res) {
  const session = await authService.rotateRefreshToken(req.cookies.refreshToken);
  sendSession(res, session);
}

export async function logout(req, res) {
  await authService.logout(req.cookies.refreshToken);
  res.clearCookie("refreshToken", { path: "/api/v1/auth" });
  res.status(204).send();
}

export async function me(req, res) {
  const user = await authService.getUser(req.user.id);

  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user });
}
