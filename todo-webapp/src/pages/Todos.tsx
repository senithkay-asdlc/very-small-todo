import { useCallback, useEffect, useState, type FormEvent, type ReactElement } from "react";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListingTable,
  PageContent,
  PageTitle,
  Stack,
  TextField,
  Typography,
} from "@wso2/oxygen-ui";
import { todoApi } from "../api";
import { ForbiddenError } from "../authz/client";
import type { components } from "../generated/todo-api";

type Todo = components["schemas"]["Todo"];

const TITLE_ERROR = "Enter a title (up to 200 characters)";

function validTitle(raw: string): string | null {
  const title = raw.trim();
  return title.length >= 1 && title.length <= 200 ? title : null;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

export function TodosPage(): ReactElement {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const [editing, setEditing] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await todoApi.GET("/me/todos", { params: { query: { limit: 100 } } });
      if (error || !data) throw new Error("load failed");
      setTodos(data.data);
      setFailed(false);
    } catch (e) {
      if (e instanceof ForbiddenError) return;
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sorted = [...todos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Runs a mutation; returns true on success. A forbidden answer is routed by the client.
  async function run(action: () => Promise<{ ok: boolean; bad?: boolean }>): Promise<{ ok: boolean; bad?: boolean }> {
    try {
      return await action();
    } catch (e) {
      if (!(e instanceof ForbiddenError)) setActionError("That did not work. Try again in a moment.");
      return { ok: false };
    }
  }

  async function onAdd(event: FormEvent) {
    event.preventDefault();
    const title = validTitle(newTitle);
    if (title === null) {
      setAddError(TITLE_ERROR);
      return;
    }
    setAddError(null);
    setActionError(null);
    setAdding(true);
    const result = await run(async () => {
      const { data, response } = await todoApi.POST("/me/todos", { body: { title } });
      if (data) {
        setTodos((prev) => [data, ...prev]);
        return { ok: true };
      }
      return { ok: false, bad: response.status === 400 };
    });
    setAdding(false);
    if (result.ok) setNewTitle("");
    else if (result.bad) setAddError(TITLE_ERROR);
    else if (!result.bad) setActionError((m) => m ?? "That did not work. Try again in a moment.");
  }

  async function onToggle(todo: Todo) {
    setActionError(null);
    const result = await run(async () => {
      const { data } = await todoApi.PATCH("/me/todos/{todoId}", {
        params: { path: { todoId: todo.id } },
        body: { done: !todo.done },
      });
      if (data) {
        setTodos((prev) => prev.map((t) => (t.id === data.id ? data : t)));
        return { ok: true };
      }
      return { ok: false };
    });
    if (!result.ok) setActionError((m) => m ?? "That did not work. Try again in a moment.");
  }

  async function onDelete(todo: Todo) {
    setActionError(null);
    const result = await run(async () => {
      const { response } = await todoApi.DELETE("/me/todos/{todoId}", {
        params: { path: { todoId: todo.id } },
      });
      if (response.ok || response.status === 404) {
        setTodos((prev) => prev.filter((t) => t.id !== todo.id));
        return { ok: true };
      }
      return { ok: false };
    });
    if (!result.ok) setActionError((m) => m ?? "That did not work. Try again in a moment.");
  }

  function openEdit(todo: Todo) {
    setEditing(todo);
    setEditTitle(todo.title);
    setEditError(null);
  }

  async function onSaveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const title = validTitle(editTitle);
    if (title === null) {
      setEditError(TITLE_ERROR);
      return;
    }
    setEditError(null);
    setSaving(true);
    const result = await run(async () => {
      const { data, response } = await todoApi.PATCH("/me/todos/{todoId}", {
        params: { path: { todoId: editing.id } },
        body: { title },
      });
      if (data) {
        setTodos((prev) => prev.map((t) => (t.id === data.id ? data : t)));
        return { ok: true };
      }
      return { ok: false, bad: response.status === 400 };
    });
    setSaving(false);
    if (result.ok) setEditing(null);
    else setEditError(result.bad ? TITLE_ERROR : "That did not work. Try again in a moment.");
  }

  return (
    <PageContent>
      <PageTitle>
        <PageTitle.Header>My todos</PageTitle.Header>
      </PageTitle>

      <Stack spacing={3}>
        {failed && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => void load()}>
                Retry
              </Button>
            }
          >
            <AlertTitle>Your todos could not be loaded</AlertTitle>
            Try again in a moment.
          </Alert>
        )}
        {actionError && (
          <Alert severity="error" onClose={() => setActionError(null)}>
            {actionError}
          </Alert>
        )}

        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Add a todo
            </Typography>
            <Box component="form" onSubmit={(e: FormEvent) => void onAdd(e)} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Title"
                  required
                  placeholder="What needs doing?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  error={addError !== null}
                  helperText={addError ?? undefined}
                  fullWidth
                />
                <Stack direction="row" justifyContent="flex-end" spacing={2}>
                  <Button type="submit" variant="contained" disabled={adding}>
                    Add
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Stack spacing={1}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="h6">Todos</Typography>
            <Chip size="small" label={sorted.length} />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Newest first. Done todos stay in the list.
          </Typography>
          <ListingTable.Container>
            <ListingTable>
              <ListingTable.Head>
                <ListingTable.Row>
                  <ListingTable.Cell>Title</ListingTable.Cell>
                  <ListingTable.Cell>Added</ListingTable.Cell>
                  <ListingTable.Cell>Status</ListingTable.Cell>
                  <ListingTable.Cell align="right">Actions</ListingTable.Cell>
                </ListingTable.Row>
              </ListingTable.Head>
              <ListingTable.Body>
                {loading ? (
                  <ListingTable.Row>
                    <ListingTable.Cell colSpan={4} align="center">
                      <CircularProgress size={24} aria-label="Loading todos" />
                    </ListingTable.Cell>
                  </ListingTable.Row>
                ) : sorted.length === 0 ? (
                  <ListingTable.Row>
                    <ListingTable.Cell colSpan={4}>
                      {!failed && (
                        <ListingTable.EmptyState
                          title="No todos yet"
                          description="Add your first todo above."
                        />
                      )}
                    </ListingTable.Cell>
                  </ListingTable.Row>
                ) : (
                  sorted.map((todo) => (
                    <ListingTable.Row key={todo.id}>
                      <ListingTable.Cell>
                        <Typography
                          variant="body2"
                          sx={{ textDecoration: todo.done ? "line-through" : "none" }}
                          color={todo.done ? "text.secondary" : "text.primary"}
                        >
                          {todo.title}
                        </Typography>
                      </ListingTable.Cell>
                      <ListingTable.Cell>{formatDate(todo.createdAt)}</ListingTable.Cell>
                      <ListingTable.Cell>
                        <Chip
                          size="small"
                          label={todo.done ? "Done" : "Not done"}
                          color={todo.done ? "success" : "warning"}
                        />
                      </ListingTable.Cell>
                      <ListingTable.Cell align="right">
                        <ListingTable.RowActions visibility="always" align="right">
                          <Button size="small" variant="text" onClick={() => void onToggle(todo)}>
                            {todo.done ? "Mark not done" : "Mark done"}
                          </Button>
                          <Button size="small" variant="text" onClick={() => openEdit(todo)}>
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="text"
                            color="error"
                            onClick={() => void onDelete(todo)}
                          >
                            Delete
                          </Button>
                        </ListingTable.RowActions>
                      </ListingTable.Cell>
                    </ListingTable.Row>
                  ))
                )}
              </ListingTable.Body>
            </ListingTable>
          </ListingTable.Container>
        </Stack>
      </Stack>

      <Dialog open={editing !== null} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={(e: FormEvent) => void onSaveEdit(e)} noValidate>
          <DialogTitle>Edit todo</DialogTitle>
          <DialogContent>
            <TextField
              label="Title"
              required
              autoFocus
              margin="dense"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              error={editError !== null}
              helperText={editError ?? undefined}
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              Save
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </PageContent>
  );
}
