import { http, HttpResponse } from "msw";
import type { components } from "../src/generated/todo-api";

type Todo = components["schemas"]["Todo"];

// State lives in the page: any full page load re-runs this module and restores
// the seed. Only in-app navigation carries changes forward.
// Every row belongs to the mock caller: /me/todos never serves anyone else's.
let todos: Todo[] = [
  { id: "todo-1", title: "Buy oat milk", done: false, createdAt: "2026-01-14T09:10:00Z" },
  { id: "todo-2", title: "Book dentist appointment", done: true, createdAt: "2026-01-13T17:45:00Z" },
  { id: "todo-3", title: "Send invoice to Acme", done: false, createdAt: "2026-01-12T11:30:00Z" },
  { id: "todo-4", title: "Renew library card", done: true, createdAt: "2026-01-10T08:05:00Z" },
];
let nextId = 5;

const bad = (message: string) =>
  HttpResponse.json({ code: 400, message }, { status: 400 });
const notFound = () =>
  HttpResponse.json({ code: 404, message: "Todo not found" }, { status: 404 });

export const handlers = [
  http.get("/api/me/todos", ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? 20);
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const sorted = [...todos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json({
      count: sorted.length,
      next: null,
      previous: null,
      data: sorted.slice(offset, offset + limit),
    });
  }),

  http.post("/api/me/todos", async ({ request }) => {
    const input = (await request.json()) as { title?: string };
    const title = (input?.title ?? "").trim();
    if (title === "" || title.length > 200) return bad("Title must be 1-200 characters");
    const created: Todo = {
      id: `todo-${nextId++}`,
      title,
      done: false,
      createdAt: new Date().toISOString(),
    };
    todos = [...todos, created];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch("/api/me/todos/:todoId", async ({ params, request }) => {
    const input = (await request.json()) as { title?: string; done?: boolean };
    const existing = todos.find((t) => t.id === params.todoId);
    if (!existing) return notFound();
    if (input.title !== undefined) {
      const title = input.title.trim();
      if (title === "" || title.length > 200) return bad("Title must be 1-200 characters");
      existing.title = title;
    }
    if (input.done !== undefined) existing.done = input.done;
    return HttpResponse.json(existing);
  }),

  http.delete("/api/me/todos/:todoId", ({ params }) => {
    const before = todos.length;
    todos = todos.filter((t) => t.id !== params.todoId);
    return before === todos.length ? notFound() : new HttpResponse(null, { status: 204 });
  }),
];
