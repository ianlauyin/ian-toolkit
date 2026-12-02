mod list;
mod replace;

use axum::Router;
use axum::routing::get;

use crate::router::api::todo::cards::list::list;
use crate::router::api::todo::cards::replace::replace;
use crate::router::state::AppState;

pub(super) fn cards() -> Router<AppState> {
    Router::new().route("/todo/cards", get(list).put(replace))
}
