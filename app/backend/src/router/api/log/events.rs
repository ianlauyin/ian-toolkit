mod list;

use axum::Router;
use axum::routing::get;

use crate::router::api::log::events::list::list;
use crate::router::state::AppState;

pub(super) fn events() -> Router<AppState> {
    Router::new().route("/log/events", get(list))
}
