import { useState, type ReactNode } from "react";
import {
  Alert, AppShell, Button, Detail, Dialog, EmptyState, Field, Form, Heading, Screen, Section, Table,
  defineApp, useCollection, useDisplayState,
} from "@wso2/prototype-kit";

interface Todo { id: string; title: string; done: boolean; createdAt: string }

const todos: Todo[] = [
  { id: "todo-1", title: "Buy oat milk", done: false, createdAt: "2026-01-14 09:10" },
  { id: "todo-2", title: "Book dentist appointment", done: true, createdAt: "2026-01-13 17:45" },
  { id: "todo-3", title: "Send invoice to Acme", done: false, createdAt: "2026-01-12 11:30" },
  { id: "todo-4", title: "Renew library card", done: true, createdAt: "2026-01-10 08:05" },
];

const user = { name: "Maya Fernando", email: "maya@acme.example" };

function Shell({ children }: { children: ReactNode }) {
  return (
    <AppShell
      id="shell"
      user={user}
      nav={[{ id: "nav.todos", label: "My todos", to: "screen.todos" }]}
      account="screen.account"
      signOut="screen.signed-out"
    >
      {children}
    </AppShell>
  );
}

function Todos() {
  const state = useDisplayState();
  const all = useCollection<Todo>("todos");
  const [editing, setEditing] = useState<string | null>(null);
  const [counter, setCounter] = useState(0);
  const items = state === "state.empty" ? [] : [...all.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const target = editing ? all.get(editing) : undefined;
  return (
    <Shell>
      <Heading id="heading.todos" text="My todos" />
      {state === "state.failed" && (
        <Alert id="alert.failed" tone="error" title="Your todos could not be loaded" text="Try again in a moment." />
      )}
      <Section id="section.add" title="Add a todo">
        <Form
          id="form.add"
          onSubmit={(values) => {
            const title = (values["field.title"] ?? "").trim();
            if (title === "") return;
            all.create({ title, done: false, createdAt: `2026-01-15 10:${String(10 + counter).padStart(2, "0")}` });
            setCounter(counter + 1);
          }}
          actions={<Button id="btn.add" label="Add" emphasis="primary" submit />}
        >
          <Field
            id="field.title"
            label="Title"
            required
            placeholder="What needs doing?"
            error={state === "state.validation-error" ? "Enter a title (up to 200 characters)" : undefined}
          />
        </Form>
      </Section>
      <Section id="section.list" title="Todos" count={items.length} subtitle="Newest first. Done todos stay in the list.">
        <Table
          id="table.todos"
          columns={["Title", "Added", { label: "Status", kind: "status" }]}
          rows={items.map((t) => ({
            id: `todo.${t.id}`,
            cells: [t.title, t.createdAt],
            status: { text: t.done ? "Done" : "Not done", tone: t.done ? "success" : "warning" },
            actions: [
              { id: `todo.${t.id}.toggle`, label: t.done ? "Mark not done" : "Mark done", onPress: () => all.update(t.id, { done: !t.done }) },
              { id: `todo.${t.id}.edit`, label: "Edit", onPress: () => setEditing(t.id) },
              { id: `todo.${t.id}.delete`, label: "Delete", emphasis: "danger", onPress: () => all.remove(t.id) },
            ],
          }))}
          empty={<EmptyState id="empty.todos" title="No todos yet" text="Add your first todo above." />}
        />
      </Section>
      <Dialog id="dialog.edit" title="Edit todo" open={editing !== null} onClose={() => setEditing(null)}>
        <Form
          id="form.edit"
          onSubmit={(values) => {
            const title = (values["field.edit-title"] ?? "").trim();
            if (editing && title !== "") {
              all.update(editing, { title });
              setEditing(null);
            }
          }}
          actions={<Button id="btn.edit.save" label="Save" emphasis="primary" submit />}
        >
          <Field id="field.edit-title" label="Title" required defaultValue={target?.title ?? ""} />
        </Form>
      </Dialog>
    </Shell>
  );
}

function Account() {
  return (
    <Shell>
      <Heading id="heading.account" text="Account" />
      <Detail id="detail.account" fields={[{ label: "Name", value: user.name }, { label: "Email", value: user.email }]} />
    </Shell>
  );
}

function SignedOut() {
  return (
    <Screen>
      <Heading id="heading.signed-out" text="You are signed out" />
      <Button id="btn.sign-in" label="Sign in" emphasis="primary" to="screen.todos" />
    </Screen>
  );
}

export default defineApp({
  screens: {
    "screen.todos": Todos,
    "screen.account": Account,
    "screen.signed-out": SignedOut,
  },
  data: { todos },
});
