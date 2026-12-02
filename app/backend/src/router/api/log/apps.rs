mod list;

use axum::Router;
use axum::routing::get;

use crate::router::api::log::apps::list::list;
use crate::router::state::AppState;

pub(super) fn apps() -> Router<AppState> {
    Router::new().route("/log/apps", get(list))
}
