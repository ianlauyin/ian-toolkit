use serde::Deserialize;
use serde::Serialize;

use ian_framework_rs::exception;
use ian_framework_rs::exception::Exception;
use ian_framework_rs::http::error_code;

use crate::db::Db;

#[derive(Default, Deserialize, Serialize, Debug, PartialEq, Eq)]
pub(crate) struct Lists {
    pub(crate) pending: Vec<Card>,
    pub(crate) ongoing: Vec<Card>,
    pub(crate) reviewing: Vec<Card>,
}

#[derive(Deserialize, Serialize, Debug, PartialEq, Eq)]
pub(crate) struct Card {
    pub(crate) title: String,
    pub(crate) detail: String,
    pub(crate) deadline: String,
}

pub(crate) async fn list(db: &Db) -> Result<Lists, Exception> {
    let rows: Vec<(String, String, String, String)> =
        sqlx::query_as("SELECT section, title, detail, deadline FROM todo ORDER BY position")
            .fetch_all(&db.pool)
            .await
            .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))?;
    let mut lists = Lists::default();
    for (section, title, detail, deadline) in rows {
        let card = Card {
            title,
            detail,
            deadline,
        };
        match section.as_str() {
            "pending" => lists.pending.push(card),
            "ongoing" => lists.ongoing.push(card),
            _ => lists.reviewing.push(card),
        }
    }
    Ok(lists)
}

pub(crate) async fn replace(db: &Db, lists: &Lists) -> Result<(), Exception> {
    let data = serde_json::to_string(lists)
        .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))?;
    let mut tx = db
        .pool
        .begin()
        .await
        .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))?;
    sqlx::query("DELETE FROM todo")
        .execute(&mut *tx)
        .await
        .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))?;
    sqlx::query(
        "INSERT INTO todo (section, position, title, detail, deadline) \
         SELECT s.key, c.key, c.value ->> 'title', c.value ->> 'detail', c.value ->> 'deadline' \
         FROM json_each(?1) s, json_each(s.value) c",
    )
    .bind(data)
    .execute(&mut *tx)
    .await
    .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))?;
    tx.commit()
        .await
        .map_err(|e| exception!(code = error_code::BAD_GATEWAY, e.to_string()))
}
