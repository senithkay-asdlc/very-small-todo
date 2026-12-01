# Domain model

A todo belongs to exactly one signed-in user and holds a title and a done flag.

```mermaid
erDiagram
    USER ||--o{ TODO : owns
    USER {
        string id "subject of the sign-in token"
    }
    TODO {
        string id PK
        string ownerId "token subject"
        string title "1-200 chars"
        boolean done
        datetime createdAt
    }
```

Users live in the identity provider; the service stores only the owner's subject on each todo.