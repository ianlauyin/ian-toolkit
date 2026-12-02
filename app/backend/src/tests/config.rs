use crate::config::env_file_value;

#[test]
fn reads_a_value_of_the_env_file() {
    let text = "A=1\nexport B = \"two\"\nC=\n";
    assert_eq!(env_file_value(text, "A").as_deref(), Some("1"));
    assert_eq!(env_file_value(text, "B").as_deref(), Some("two"));
    assert_eq!(env_file_value(text, "C"), None);
    assert_eq!(env_file_value(text, "D"), None);
}
