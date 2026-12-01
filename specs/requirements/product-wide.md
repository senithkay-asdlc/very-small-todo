# Product-wide

Rules that apply to more than one feature.

## Requirements

- P1 Users sign in via SSO through the platform identity provider; every todo belongs to the signed-in user and is visible only to them. \[org default\] Applies to: all.
- P2 Todos are persisted in a database. Applies to: all.

## Decisions

- Web app built as a TypeScript + React single-page app; services in Ballerina. \[org default\]

