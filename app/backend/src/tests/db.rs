use crate::db::Db;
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
