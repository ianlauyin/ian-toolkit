use crate::report::title;

#[test]
fn reads_the_title_of_a_report() {
    assert_eq!(
        title("<html><head><title> Login change </title></head>"),
        Some("Login change")
    );
    assert_eq!(title("<html><head><title></title></head>"), None);
    assert_eq!(title("<html><body>text</body></html>"), None);
}
