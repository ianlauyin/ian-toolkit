mod repos;

use axum::Router;

use crate::router::state::AppState;

pub(super) fn report() -> Router<AppState> {
    Router::new().merge(repos::repos())
}
