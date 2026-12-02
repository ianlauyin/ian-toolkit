use axum::Json;
use axum::extract::State;

use crate::router::state::AppState;

pub(super) async fn list(State(state): State<AppState>) -> Json<Vec<String>> {
    Json(
        state
            .log_servers
            .iter()
            .map(|server| server.name.clone())
            .collect(),
    )
}
