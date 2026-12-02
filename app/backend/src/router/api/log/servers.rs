mod list;

use axum::Router;
use axum::routing::get;

use crate::router::api::log::servers::list::list;
use crate::router::state::AppState;

pub(super) fn servers() -> Router<AppState> {
    Router::new().route("/log/servers", get(list))
}
