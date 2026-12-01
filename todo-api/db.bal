import ballerinax/postgresql;
import ballerinax/postgresql.driver as _;

function orDefault(string value, string fallback) returns string => value == "" ? fallback : value;

function newDbClient() returns postgresql:Client|error {
    int port = check int:fromString(orDefault(dbPortText, "5432"));
    return new (host = orDefault(dbHost, "localhost"), username = orDefault(dbUser, "postgres"),
        password = dbPassword, database = orDefault(dbName, "todo"), port = port);
}

final postgresql:Client db = check newDbClient();

function initSchema() returns error? {
    _ = check db->execute(`
        CREATE TABLE IF NOT EXISTS todos (
            id TEXT PRIMARY KEY,
            owner_id TEXT NOT NULL,
            title VARCHAR(200) NOT NULL,
            done BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`);
    _ = check db->execute(`CREATE INDEX IF NOT EXISTS todos_owner_created_idx ON todos (owner_id, created_at DESC)`);
}

// Runs before the listener starts; a failure stops the service.
final () schemaReady = check initSchema();
