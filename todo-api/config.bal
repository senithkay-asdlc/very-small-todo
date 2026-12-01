import ballerina/os;

// Wiring names from design.json; empty when unset, defaults applied in db.bal.
configurable string dbHost = os:getEnv("TODO_DB_HOST");
configurable string dbPortText = os:getEnv("TODO_DB_PORT");
configurable string dbName = os:getEnv("TODO_DB_DBNAME");
configurable string dbUser = os:getEnv("TODO_DB_USER");
configurable string dbPassword = os:getEnv("TODO_DB_PASSWORD");
