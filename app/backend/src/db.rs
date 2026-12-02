pub(crate) mod log;
pub(crate) mod todo;

use sqlx::SqlitePool;
use sqlx::sqlite::SqliteConnectOptions;
use sqlx::sqlite::SqlitePoolOptions;

use ian_framework_rs::exception;
use ian_framework_rs::exception::Exception;
use ian_framework_rs::http::error_code;

const SCHEMA: &str = "CREATE TABLE IF NOT EXISTS todo (section TEXT NOT NULL, position INTEGER NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL, deadline TEXT NOT NULL, PRIMARY KEY (section, position));";

#[derive(Clone)]
pub(crate) struct Db {
    pool: SqlitePool,
}

impl Db {
    pub(crate) async fn open(path: &str) -> Result<Self, Exception> {
        let options = if path == ":memory:" {
            SqliteConnectOptions::new().in_memory(true)
        } else {
            SqliteConnectOptions::new()
                .filename(path)
                .create_if_missing(true)
        };
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(options)
            .await
            .map_err(|e| {
                exception!(
                    code = error_code::INTERNAL_ERROR,
                    format!("failed to open {path}: {e}")
                )
            })?;
        sqlx::raw_sql(SCHEMA).execute(&pool).await.map_err(|e| {
            exception!(
                code = error_code::INTERNAL_ERROR,
                format!("failed to create the tables: {e}")
            )
        })?;
        Ok(Self { pool })
    }
}
