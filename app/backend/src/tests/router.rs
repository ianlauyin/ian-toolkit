use axum::Router;
use axum::body::{Body, to_bytes};
use axum::http::Request;
use axum::http::StatusCode;
use axum::http::header::CONTENT_TYPE;
use serde_json::Value;
use serde_json::json;
use tower::ServiceExt as _;

use crate::db::Db;
use crate::router::router;
use crate::router::state::AppState;

async fn test_app() -> Router {
    router(AppState {
        db: Db::open(":memory:").await.unwrap(),
    })
}

async fn send(app: &Router, req: Request<Body>) -> (StatusCode, String) {
    let res = app.clone().oneshot(req).await.unwrap();
    let status = res.status();
    let body = to_bytes(res.into_body(), usize::MAX).await.unwrap();
    (status, String::from_utf8(body.to_vec()).unwrap())
}

fn get(uri: &str) -> Request<Body> {
    Request::get(uri)
        .header("sec-fetch-site", "same-origin")
        .body(Body::empty())
        .unwrap()
}

fn put_json(body: &str) -> Request<Body> {
    Request::put("/api/todo/cards")
        .header("sec-fetch-site", "same-origin")
        .header(CONTENT_TYPE, "application/json")
        .body(Body::from(body.to_owned()))
        .unwrap()
}

fn error_of(body: &str) -> Value {
    serde_json::from_str::<Value>(body).unwrap()["message"].clone()
}

#[tokio::test]
async fn health_returns_ok() {
    let (status, body) = send(&test_app().await, get("/health")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        serde_json::from_str::<Value>(&body).unwrap(),
        json!({ "ok": true })
    );
}

#[tokio::test]
async fn replace_then_list_todo_cards() {
    let app = test_app().await;
    let (status, body) = send(&app, get("/api/todo/cards")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        serde_json::from_str::<Value>(&body).unwrap(),
        json!({ "pending": [], "ongoing": [], "reviewing": [] })
    );
    let saved = send(
        &app,
        put_json(
            r#"{"pending":[{"title":"a","detail":"","deadline":"","x":1}],"ongoing":[],"reviewing":[]}"#,
        ),
    )
    .await;
    assert_eq!(saved, (StatusCode::OK, "null".to_owned()));
    let (status, body) = send(&app, get("/api/todo/cards")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        serde_json::from_str::<Value>(&body).unwrap(),
        json!({
            "pending": [{ "title": "a", "detail": "", "deadline": "" }],
            "ongoing": [],
            "reviewing": []
        })
    );
}

#[tokio::test]
async fn bad_requests_return_errors() {
    let app = test_app().await;
    let text = Request::put("/api/todo/cards")
        .header("sec-fetch-site", "same-origin")
        .body(Body::from(r#"{"pending":[],"ongoing":[],"reviewing":[]}"#))
        .unwrap();
    let (status, _) = send(&app, text).await;
    assert_eq!(status, StatusCode::UNSUPPORTED_MEDIA_TYPE);

    let (status, _) = send(&app, put_json(r#"{"pending":[]}"#)).await;
    assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);

    let (status, body) = send(
        &app,
        Request::get("/api/todo/cards").body(Body::empty()).unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    assert!(error_of(&body).is_string());
}

#[tokio::test]
async fn report_repos_returns_a_list() {
    let (status, body) = send(&test_app().await, get("/api/report/repos")).await;
    assert_eq!(status, StatusCode::OK);
    assert!(serde_json::from_str::<Value>(&body).unwrap().is_array());
}
