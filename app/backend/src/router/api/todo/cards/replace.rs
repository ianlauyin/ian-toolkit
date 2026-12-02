use axum::Json;
use axum::extract::State;

use ian_framework_rs::exception::Exception;

use crate::db::todo;
use crate::db::todo::Lists;
use crate::router::state::AppState;

pub(super) async fn replace(
    State(state): State<AppState>,
    Json(lists): Json<Lists>,
) -> Result<Json<()>, Exception> {
    todo::replace(&state.db, &lists).await.map(Json)
}
