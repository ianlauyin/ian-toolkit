use ian_framework_rs::env;
use ian_framework_rs::exception::Exception;

use crate::env::HOME;

pub(crate) fn home() -> Result<String, Exception> {
    env::required(HOME)
}
