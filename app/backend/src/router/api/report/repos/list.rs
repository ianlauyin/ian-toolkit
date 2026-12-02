use axum::Json;

use crate::report::Repo;
use crate::report::repos;

pub(super) async fn list() -> Json<Vec<Repo>> {
    Json(repos())
}
