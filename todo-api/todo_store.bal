import ballerina/sql;
import ballerina/uuid;

function countTodos(string ownerId) returns int|error {
    int total = check db->queryRow(`SELECT COUNT(*) FROM todos WHERE owner_id = ${ownerId}`);
    return total;
}

function listTodos(string ownerId, int 'limit, int offset) returns Todo[]|error {
    sql:ParameterizedQuery query = `SELECT id, title, done, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt" FROM todos WHERE owner_id = ${ownerId} ORDER BY created_at DESC, id DESC LIMIT ${'limit} OFFSET ${offset}`;
    stream<Todo, sql:Error?> rows = db->query(query);
    return from Todo row in rows
        select row;
}

function insertTodo(string ownerId, string title) returns Todo|error {
    string todoId = uuid:createType4AsString();
    sql:ParameterizedQuery query = `INSERT INTO todos (id, owner_id, title, done) VALUES (${todoId}, ${ownerId}, ${title}, FALSE) RETURNING id, title, done, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"`;
    Todo todo = check db->queryRow(query);
    return todo;
}

// () when the todo does not exist for this owner.
function findTodo(string ownerId, string todoId) returns Todo|()|error {
    sql:ParameterizedQuery query = `SELECT id, title, done, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt" FROM todos WHERE id = ${todoId} AND owner_id = ${ownerId}`;
    Todo|sql:Error row = db->queryRow(query);
    if row is sql:NoRowsError {
        return ();
    }
    return row;
}

function changeTodo(string ownerId, string todoId, string title, boolean done) returns Todo|()|error {
    sql:ParameterizedQuery query = `UPDATE todos SET title = ${title}, done = ${done} WHERE id = ${todoId} AND owner_id = ${ownerId} RETURNING id, title, done, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"`;
    Todo|sql:Error row = db->queryRow(query);
    if row is sql:NoRowsError {
        return ();
    }
    return row;
}

// false when nothing matched.
function removeTodo(string ownerId, string todoId) returns boolean|error {
    sql:ExecutionResult result = check db->execute(`DELETE FROM todos WHERE id = ${todoId} AND owner_id = ${ownerId}`);
    int? affected = result.affectedRowCount;
    return affected is int && affected > 0;
}
