pub(crate) mod api;
pub(crate) mod state;

use axum::Router;
use axum::middleware::from_fn;
use tower_http::services::ServeDir;

use ian_framework_rs::http::middleware;
use ian_framework_rs::http::router::health_router;
use ian_framework_rs::http::router::spa_router;
use ian_framework_rs::http::router::version_router;

use crate::report;
use crate::router::state::AppState;

pub(crate) fn router(state: AppState) -> Router {
    report::dirs()
        .into_iter()
        .fold(
            Router::new().nest("/api", api::api(state)),
            |router, (repo, dir)| {
                router.nest_service(&format!("/report-file/{repo}"), ServeDir::new(dir))
            },
        )
        .merge(spa_router().layer(from_fn(middleware::security_headers)))
        .merge(version_router())
        .merge(health_router())
}
