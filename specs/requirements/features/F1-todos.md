# Todos

## Purpose

A signed-in user adds, completes, edits and deletes their own todos, kept in a database.

## User Stories

- F1.1 As a signed-in user, I add a todo by entering a title.
- F1.2 As a signed-in user, I see all my todos in one list, newest first.
- F1.3 As a signed-in user, I mark a todo done and mark it not done again.
- F1.4 As a signed-in user, I edit a todo's title.
- F1.5 As a signed-in user, I delete a todo, and it is gone for good.
- F1.6 As a signed-in user, I see an empty-list message when I have no todos.
- F1.7 As a signed-in user, I cannot save a todo with an empty title.

## Decisions

- A todo holds a title and a done flag only.
- Done todos stay in the same list, shown struck through.
- Deleting is permanent, with no trash and no confirmation prompt.
- A new todo starts not done. *assumed*
- A title is at most 200 characters; surrounding spaces are trimmed. *assumed*
- A person who signs in but has not been added to the todo users group sees a no-access page. *assumed*