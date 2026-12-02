use axum::Json;
use axum::extract::State;

use ian_framework_rs::exception::Exception;

use crate::db::todo;
use crate::db::todo::Lists;
use crate::router::state::AppState;

pub(super) async fn list(State(state): State<AppState>) -> Result<Json<Lists>, Exception> {
    todo::list(&state.db).await.map(Json)
}
