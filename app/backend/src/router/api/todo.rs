mod cards;

use axum::Router;

use crate::router::state::AppState;

pub(super) fn todo() -> Router<AppState> {
    Router::new().merge(cards::cards())
}
