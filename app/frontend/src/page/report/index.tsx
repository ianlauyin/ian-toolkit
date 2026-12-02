import {For, onSettled} from "solid-js";
import {reportPath, reportTree} from "util/report";
import {ReportPageContext} from "./context";
import type {JSX} from "@solidjs/web";
import type {ReportNode} from "util/report";
import type {Repo} from "./type";
import "./index.css";

export function ReportPage(): JSX.Element {
    const page = new ReportPageContext();
    const tree = (): ReportNode[] => reportTree(page.store.repos.find(repo => repo.name === page.store.repo)?.files ?? []);
    const url = (): string => (page.store.selected ? reportPath(page.store.repo, page.store.selected) : "");

    onSettled((): void => {
        page.load();
    });

    return (
        <div id="report-page" class="report-page">
            <h1>Report</h1>
            <p class="g-note">
                Each tab is a repo that has a <code>report/</code> folder. The list shows each <code>.html</code> file in a folder of it.
            </p>
            <p class="report-page-bar">
                <button
                    class="g-button"
                    type="button"
                    aria-disabled={page.store.loading ? "true" : "false"}
                    onClick={(): void => {
                        if (!page.store.loading) {
                            page.load();
                        }
                    }}
                >
                    Sync
                </button>
                <span class={page.store.failed ? "g-error" : "g-note"}>{page.store.message}</span>
                <a href={url()} target="_blank" rel="noopener" hidden={!url()}>
                    Open in a new tab
                </a>
            </p>
            <div class="g-tabs" hidden={page.store.repos.length === 0}>
                <For each={page.store.repos}>
                    {(repo: Repo): JSX.Element => (
                        <button type="button" class={{"g-on": page.store.repo === repo.name}} onClick={(): void => page.openRepo(repo.name)}>
                            {repo.name} <span class="g-note">{repo.files.length}</span>
                        </button>
                    )}
                </For>
            </div>
            <p class="g-note" hidden={page.store.repos.length === 0 || tree().length > 0}>
                No report here.
            </p>
            <div class="report-page-tree" hidden={tree().length === 0}>
                <Tree nodes={tree()} selected={page.store.selected} onSelect={(path: string): void => page.select(path)} />
            </div>
            {url() ? <iframe class="report-page-frame" sandbox="allow-same-origin allow-popups" src={url()} title="Report" /> : null}
        </div>
    );
}

function Tree(props: {nodes: ReportNode[]; selected: string; onSelect: (path: string) => void}): JSX.Element {
    return (
        <ul class="report-page-branch">
            <For each={props.nodes}>
                {(node: ReportNode): JSX.Element => (
                    <li>
                        {node.path ? (
                            <button type="button" class={{"report-page-file": true, "report-page-open": props.selected === node.path}} onClick={(): void => props.onSelect(node.path)}>
                                {node.name} <span class="g-note">{node.title}</span>
                            </button>
                        ) : (
                            <>
                                <div class="report-page-folder">{node.name}</div>
                                <Tree nodes={node.children} selected={props.selected} onSelect={props.onSelect} />
                            </>
                        )}
                    </li>
                )}
            </For>
        </ul>
    );
}
