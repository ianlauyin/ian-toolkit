use std::fs;
use std::fs::File;
use std::io::Read as _;
use std::path::Path;
use std::time::UNIX_EPOCH;

use serde::Serialize;
use serde_json::Value;

use crate::config;
use crate::env::PROJECTS_FILE;
use crate::env::REPORT_DIR;

#[derive(Serialize)]
pub(crate) struct Repo {
    name: String,
    files: Vec<ReportFile>,
}

#[derive(Serialize)]
pub(crate) struct ReportFile {
    path: String,
    title: String,
    updated: u64,
}

pub(crate) fn dirs() -> Vec<(String, String)> {
    let projects: Value = fs::read_to_string(PROJECTS_FILE)
        .ok()
        .and_then(|text| serde_json::from_str(&text).ok())
        .unwrap_or_default();
    let home = config::home().unwrap_or_default();
    let mut out = vec![("ian-work-center".to_owned(), REPORT_DIR.to_owned())];
    for (name, project) in projects.as_object().into_iter().flatten() {
        let path = project["path"].as_str().unwrap_or_default();
        out.push((
            name.clone(),
            format!("{}/report", path.replacen('~', &home, 1)),
        ));
    }
    out
}

pub(crate) fn repos() -> Vec<Repo> {
    dirs()
        .into_iter()
        .filter(|(_, dir)| Path::new(dir).is_dir())
        .map(|(name, dir)| Repo {
            name,
            files: files(Path::new(&dir)),
        })
        .collect()
}

pub(crate) fn title(html: &str) -> Option<&str> {
    let (_, rest) = html.split_once("<title>")?;
    let (title, _) = rest.split_once("</title>")?;
    let title = title.trim();
    (!title.is_empty()).then_some(title)
}

fn files(root: &Path) -> Vec<ReportFile> {
    let mut out = Vec::new();
    for folder in fs::read_dir(root).into_iter().flatten().flatten() {
        for entry in fs::read_dir(folder.path()).into_iter().flatten().flatten() {
            let name = entry.file_name().to_string_lossy().into_owned();
            if !name.ends_with(".html") {
                continue;
            }
            let Ok(file) = File::open(entry.path()) else {
                continue;
            };
            let updated = file
                .metadata()
                .and_then(|m| m.modified())
                .ok()
                .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                .map_or(0, |d| d.as_secs());
            let mut head = Vec::new();
            let _ = file.take(4096).read_to_end(&mut head);
            out.push(ReportFile {
                path: format!("{}/{name}", folder.file_name().to_string_lossy()),
                title: title(&String::from_utf8_lossy(&head))
                    .unwrap_or_default()
                    .to_owned(),
                updated,
            });
        }
    }
    out.sort_by(|a, b| a.path.cmp(&b.path));
    out
}
