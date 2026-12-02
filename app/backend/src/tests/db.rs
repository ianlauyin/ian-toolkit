use crate::db::Db;
use crate::db::log::EventQuery;
use crate::db::log::Filter;
use crate::db::log::events_sql;
use crate::db::todo;
use crate::db::todo::Card;
use crate::db::todo::Lists;

#[tokio::test]
async fn replace_todo_keeps_the_section_and_the_order_of_each_card() {
    let db = Db::open(":memory:").await.unwrap();
    let card = |title: &str| Card {
        title: title.to_owned(),
        detail: "d".to_owned(),
        deadline: "2026-12-01".to_owned(),
    };
    assert_eq!(todo::list(&db).await.unwrap(), Lists::default());
    todo::replace(
        &db,
        &Lists {
            pending: vec![card("x")],
            ongoing: vec![],
            reviewing: vec![],
        },
    )
    .await
    .unwrap();
    let lists = Lists {
        pending: vec![card("b"), card("a")],
        ongoing: vec![],
        reviewing: vec![card("c")],
    };
    todo::replace(&db, &lists).await.unwrap();
    assert_eq!(todo::list(&db).await.unwrap(), lists);
}

fn event_query(page: i64, sort: &str) -> EventQuery {
    EventQuery {
        server: "s".to_owned(),
        app: "a".to_owned(),
        page,
        sort: sort.to_owned(),
        desc: true,
        filters: String::new(),
    }
}

fn filter(field: &str, value: &str) -> Filter {
    Filter {
        field: field.to_owned(),
        value: value.to_owned(),
    }
}

#[test]
fn events_sql_binds_each_filter_value_and_map_key() {
    let filters = [filter("level", "warn"), filter("context.a.b", "1")];
    let (sql, binds) = events_sql(&event_query(3, "latency_ms"), &filters).unwrap();
    assert_eq!(binds, ["warn", "a.b", "1"]);
    assert!(sql.contains("app = $1 AND strpos(level, $2) > 0 AND strpos(context ->> $3, $4) > 0"));
    assert!(sql.contains("ORDER BY latency_ms DESC NULLS LAST, seq DESC"));
    assert!(sql.contains("LIMIT 100 OFFSET 200"));
}

#[test]
fn events_sql_rejects_a_bad_page_sort_or_field() {
    let message = |query: &EventQuery, filters: &[Filter]| {
        events_sql(query, filters).unwrap_err().message().to_owned()
    };
    assert_eq!(message(&event_query(0, "ts"), &[]), "bad page");
    assert_eq!(message(&event_query(1, "seq; DROP"), &[]), "bad sort");
    let ts = event_query(1, "ts");
    assert_eq!(message(&ts, &[filter("other.a", "1")]), "bad filter field");
    assert_eq!(message(&ts, &[filter("app", "1")]), "bad filter field");
}
