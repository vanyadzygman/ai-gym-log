import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildApp } from './app';
import { loadEnv } from './config/env';

// One app per function instance: Vercel keeps the instance alive between requests.
const app = buildApp(loadEnv());
const ready = app.ready();

/** Entry point of the Vercel function api/index.js: hands every /api request to Fastify. */
export default async function handler(request: IncomingMessage, response: ServerResponse) {
  await ready;
  app.server.emit('request', request, response);
}
