import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./generated/todo-api";
import { ForbiddenError, authorizationHeader, classifyResponse } from "./authz/client";

// Same-origin: nginx proxies /api to todo-api through the gateway.
export const todoApi = createClient<paths>({ baseUrl: "/api" });

const authorization: Middleware = {
  async onRequest({ request }) {
    const header = await authorizationHeader();
    if (header) request.headers.set("Authorization", header);
    return request;
  },
  async onResponse({ response }) {
    if ((await classifyResponse(response.status)) === "forbidden") {
      throw new ForbiddenError(response.status);
    }
    return response;
  },
};

todoApi.use(authorization);
