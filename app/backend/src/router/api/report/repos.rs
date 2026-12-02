mod list;

use axum::Router;
use axum::routing::get;

use crate::router::api::report::repos::list::list;
use crate::router::state::AppState;

pub(super) fn repos() -> Router<AppState> {
    Router::new().route("/report/repos", get(list))
}
