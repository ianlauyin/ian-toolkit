mod api;

use std::sync::Arc;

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

fn test_app() -> Router {
    router(AppState {
        db: Arc::new(Db::open(":memory:").unwrap()),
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
    Request::put("/api/page")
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
    let (status, body) = send(&test_app(), get("/health")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        serde_json::from_str::<Value>(&body).unwrap(),
        json!({ "ok": true })
    );
}

#[tokio::test]
async fn save_then_load_page() {
    let app = test_app();
    assert_eq!(
        send(&app, get("/api/page?name=todo-items")).await,
        (StatusCode::OK, "null".to_owned())
    );
    let saved = send(
        &app,
        put_json(
            r#"{"name":"todo-items","data":{"pending":[{"title":"a","detail":"","deadline":"","x":1}],"ongoing":[],"reviewing":[]}}"#,
        ),
    )
    .await;
    assert_eq!(saved, (StatusCode::OK, "null".to_owned()));
    let (status, body) = send(&app, get("/api/page?name=todo-items")).await;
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
    let app = test_app();
    let (status, body) = send(&app, get("/api/page?name=a_b")).await;
    assert_eq!(
        (status, error_of(&body)),
        (StatusCode::BAD_REQUEST, json!("Bad name."))
    );

    let (status, _) = send(&app, get("/api/page")).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    let text = Request::put("/api/page")
        .header("sec-fetch-site", "same-origin")
        .body(Body::from(r#"{"name":"a","data":1}"#))
        .unwrap();
    let (status, _) = send(&app, text).await;
    assert_eq!(status, StatusCode::UNSUPPORTED_MEDIA_TYPE);

    for body in [
        r#"{"name":"todo-items"}"#,
        r#"{"name":"todo-items","data":{"pending":[]}}"#,
        r#"{"name":"other","data":{}}"#,
    ] {
        let (status, _) = send(&app, put_json(body)).await;
        assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY, "{body}");
    }

    let (status, body) = send(
        &test_app(),
        Request::get("/api/page?name=todo-items")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    assert!(error_of(&body).is_string());
}
