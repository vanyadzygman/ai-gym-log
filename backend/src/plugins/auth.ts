import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Env } from '../config/env';
import { AppError } from '../lib/app-error';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string };
    user: { sub: string };
  }
}

const COOKIE = 'session';
const SESSION_DAYS = 90;
const SESSION_SECONDS = SESSION_DAYS * 24 * 60 * 60;

/** The session is a signed token in a cookie that scripts on the page cannot read. */
export function registerAuth(app: FastifyInstance, env: Env) {
  app.register(cookie);
  app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: { cookieName: COOKIE, signed: false },
    sign: { expiresIn: `${SESSION_DAYS}d` },
  });
}

export async function startSession(reply: FastifyReply, userId: string, env: Env) {
  const token = await reply.jwtSign({ sub: userId });
  reply.setCookie(COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: SESSION_SECONDS,
  });
}

export function endSession(reply: FastifyReply) {
  reply.clearCookie(COOKIE, { path: '/' });
}

export const unauthorized = () => new AppError(401, 'UNAUTHORIZED', 'Войдите в аккаунт');

/** Hook for routes that need a signed-in user. After it request.user.sub holds the user id. */
export async function requireUser(request: FastifyRequest) {
  try {
    await request.jwtVerify({ onlyCookie: true });
  } catch {
    throw unauthorized();
  }
}
