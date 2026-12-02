use ian_framework_rs::env;
use ian_framework_rs::exception::Exception;

use crate::env::HOME;

pub(crate) fn home() -> Result<String, Exception> {
    env::required(HOME)
}

pub(crate) fn env_file_value(text: &str, name: &str) -> Option<String> {
    text.lines()
        .find_map(|line| {
            let line = line.trim().trim_start_matches("export ").trim_start();
            let value = line.strip_prefix(name)?.trim_start().strip_prefix('=')?;
            Some(value.trim().trim_matches(['"', '\'']).to_owned())
        })
        .filter(|value| !value.is_empty())
}
