use std::sync::Arc;

use crate::db::Db;
use crate::db::log::LogServer;

#[derive(Clone)]
pub(crate) struct AppState {
    pub(crate) db: Db,
    pub(crate) log_servers: Arc<[LogServer]>,
}
