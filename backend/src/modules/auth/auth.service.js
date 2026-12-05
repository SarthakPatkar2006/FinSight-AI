import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    currency: user.currency,
  };
}

function createAccessToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, env.jwtAccessSecret, {
    expiresIn: env.accessTokenTtl,
  });
}

function createRefreshToken() {
  return crypto.randomBytes(48).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function issueSession(user, database = prisma) {
  const refreshToken = createRefreshToken();
  const expiresAt = new Date(Date.now() + env.refreshTokenDays * 24 * 60 * 60 * 1000);

  await database.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });

  return {
    user: toPublicUser(user),
    accessToken: createAccessToken(user),
    refreshToken,
  };
}

export async function register(input) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });

  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash },
  });

  return issueSession(user);
}

export async function login(input) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches = user && await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  return issueSession(user);
}

export async function rotateRefreshToken(rawToken) {
  if (!rawToken) {
    const error = new Error("Refresh token missing.");
    error.statusCode = 401;
    throw error;
  }

  return prisma.$transaction(async (transaction) => {
    const currentToken = await transaction.refreshToken.findFirst({
      where: {
        tokenHash: hashToken(rawToken),
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    if (!currentToken) {
      const error = new Error("Session expired. Please log in again.");
      error.statusCode = 401;
      throw error;
    }

    const revoked = await transaction.refreshToken.updateMany({
      where: { id: currentToken.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    if (revoked.count !== 1) {
      const error = new Error("Session was already refreshed. Please log in again.");
      error.statusCode = 401;
      throw error;
    }

    return issueSession(currentToken.user, transaction);
  });
}

export async function logout(rawToken) {
  if (!rawToken) return;

  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(rawToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getUser(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, currency: true },
  });
}
