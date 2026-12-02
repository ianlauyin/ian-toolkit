import {createSignal, For, onSettled} from "solid-js";
import {cellText, filterFields, pageCount} from "util/log-event";
import {LogPageContext, PAGE_SIZE} from "./context";
import type {JSX} from "@solidjs/web";
import type {Event, LogFilter} from "./type";
import "./index.css";

const COLUMNS = ["ts", "action", "latency_ms", "level", "context", "extra", "error_message"];
const SORTS = ["ts", "action", "latency_ms", "level", "error_message"];

export function LogPage(): JSX.Element {
    const page = new LogPageContext();
    const [field, setField] = createSignal("");
    const [value, setValue] = createSignal("");
    const pages = (): number => pageCount(page.store.total, PAGE_SIZE);
    const fields = (): string[] => [...new Set([...COLUMNS, ...filterFields(page.store.events)])];
    const status = (): string => {
        if (page.store.error) {
            return page.store.error;
        }
        if (page.store.loading) {
            return "Loading…";
        }
        if (page.store.servers.length === 0) {
            return "No log server in conf/log-servers.json.";
        }
        if (page.store.apps.length === 0) {
            return "No app in this log server.";
        }
        if (page.store.events.length === 0) {
            return "No event.";
        }
        const first = (page.store.page - 1) * PAGE_SIZE + 1;
        return `${first}–${first + page.store.events.length - 1} of ${page.store.total} events · Page ${page.store.page} of ${pages()}`;
    };
    const arrow = (column: string): string => {
        if (page.store.sort !== column) {
            return "";
        }
        return page.store.desc ? " ▼" : " ▲";
    };
    const openPage = (target: number): void => {
        if (!page.store.loading && target >= 1 && target <= pages()) {
            page.openPage(target);
        }
    };
    const addFilter = (event: SubmitEvent): void => {
        event.preventDefault();
        const name = field().trim();
        if (!(name && value())) {
            return;
        }
        page.addFilter(name, value());
        setField("");
        setValue("");
    };

    onSettled((): void => {
        page.load();
    });

    return (
        <div id="log-page" class="log-page">
            <h1>Logs</h1>
            <p class="g-note">
                Each tab is a log server in <code>conf/log-servers.json</code>. Each tab below it is an app in that log server. The time is in HKT. A filter keeps the events that contain the value in
                the field.
            </p>
            <div class="g-tabs" hidden={page.store.servers.length === 0}>
                <For each={page.store.servers}>
                    {(server: string): JSX.Element => (
                        <button type="button" class={{"g-on": page.store.server === server}} onClick={(): Promise<void> => page.openServer(server)}>
                            {server}
                        </button>
                    )}
                </For>
            </div>
            <div class="g-tabs log-page-apps" hidden={page.store.apps.length === 0}>
                <For each={page.store.apps}>
                    {(app: string): JSX.Element => (
                        <button type="button" class={{"g-on": page.store.app === app}} onClick={(): Promise<void> => page.openApp(app)}>
                            {app}
                        </button>
                    )}
                </For>
            </div>
            <form class="log-page-bar" onSubmit={addFilter}>
                <input
                    class="g-text-input log-page-input"
                    list="log-page-fields"
                    placeholder="Field"
                    autocomplete="off"
                    value={field()}
                    onInput={(event: InputEvent & {currentTarget: HTMLInputElement}): void => {
                        setField(event.currentTarget.value);
                    }}
                />
                <datalist id="log-page-fields">
                    <For each={fields()}>{(name: string): JSX.Element => <option value={name} />}</For>
                </datalist>
                <input
                    class="g-text-input log-page-input"
                    placeholder="Value"
                    autocomplete="off"
                    value={value()}
                    onInput={(event: InputEvent & {currentTarget: HTMLInputElement}): void => {
                        setValue(event.currentTarget.value);
                    }}
                />
                <button class="g-button" type="submit">
                    Add filter
                </button>
                <For each={page.store.filters}>
                    {(filter: LogFilter, index: () => number): JSX.Element => (
                        <span class="log-page-pill">
                            <b>{filter.field}</b>: {filter.value}
                            <button type="button" title="Remove filter" onClick={(): Promise<void> => page.removeFilter(index())}>
                                ×
                            </button>
                        </span>
                    )}
                </For>
            </form>
            <p class="log-page-bar">
                <button class="g-button" type="button" aria-disabled={page.store.loading || page.store.page <= 1 ? "true" : "false"} onClick={(): void => openPage(page.store.page - 1)}>
                    Previous
                </button>
                <button class="g-button" type="button" aria-disabled={page.store.loading || page.store.page >= pages() ? "true" : "false"} onClick={(): void => openPage(page.store.page + 1)}>
                    Next
                </button>
                <span class={page.store.error ? "g-error" : "g-note"}>{status()}</span>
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
            </p>
            <div class="log-page-list" hidden={page.store.apps.length === 0}>
                <table class="log-page-table">
                    <thead>
                        <tr>
                            <For each={COLUMNS}>
                                {(column: string): JSX.Element => (
                                    <th class={`log-page-cell log-page-column-${column}`}>
                                        {SORTS.includes(column) ? (
                                            <button type="button" class="log-page-sort" title="Sort" onClick={(): Promise<void> => page.sortBy(column)}>
                                                {column}
                                                {arrow(column)}
                                            </button>
                                        ) : (
                                            column
                                        )}
                                    </th>
                                )}
                            </For>
                        </tr>
                    </thead>
                    <tbody>
                        <For each={page.store.events}>
                            {(event: Event): JSX.Element => (
                                <tr class={`log-page-${event.level}`}>
                                    <For each={COLUMNS}>
                                        {(column: string): JSX.Element => <td class={`log-page-cell log-page-column-${column}`}>{cellText(event, {key: column, label: column})}</td>}
                                    </For>
                                </tr>
                            )}
                        </For>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
