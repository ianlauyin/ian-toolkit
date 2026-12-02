mod apps;
mod events;
mod servers;

use axum::Router;

use crate::router::state::AppState;

pub(super) fn log() -> Router<AppState> {
    Router::new()
        .merge(servers::servers())
        .merge(apps::apps())
        .merge(events::events())
}
