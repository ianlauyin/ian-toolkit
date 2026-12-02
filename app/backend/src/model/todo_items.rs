use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub(crate) struct TodoCard {
    title: String,
    detail: String,
    deadline: String,
}

#[derive(Serialize, Deserialize)]
pub(crate) struct TodoItems {
    pending: Vec<TodoCard>,
    ongoing: Vec<TodoCard>,
    reviewing: Vec<TodoCard>,
}
