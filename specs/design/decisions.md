# Technical decisions

- \[architecture\] Todos are stored in a dedicated PostgreSQL database owned by the API. *assumed* (all)
- \[data-model\] The owner is stored as the sign-in token subject; no user table. *assumed* (all)
- \[security\] Todos are reached only through /me/todos, so one user can never address another's rows. *assumed* (all)
- \[todo-api\] The list returns the caller's todos newest first, 50 per page. *assumed* (F1)