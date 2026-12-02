use axum::Json;
use axum::extract::State;
use serde::Deserialize;

use ian_framework_rs::exception;
use ian_framework_rs::exception::Exception;
use ian_framework_rs::http::error_code;

use crate::model::todo_items::TodoItems;
use crate::router::state::AppState;

#[derive(Deserialize)]
#[serde(tag = "name", content = "data", rename_all = "camelCase")]
pub(super) enum SaveRequest {
    #[serde(rename = "todo-items")]
    TodoItems(TodoItems),
}

pub(super) async fn save(
    State(state): State<AppState>,
    Json(request): Json<SaveRequest>,
) -> Result<Json<()>, Exception> {
    let (name, data) = match request {
        SaveRequest::TodoItems(data) => ("todo-items", serde_json::to_string(&data)),
    };
    let data = data.map_err(|e| exception!(code = error_code::INTERNAL_ERROR, e.to_string()))?;
    state.db.save_page(name, &data).map(Json)
}
