import type {LogEventsListEvent} from "util/ajax/api/log/events/list";

export type Event = LogEventsListEvent;

export interface LogFilter {
    field: string;
    value: string;
}

export interface LogPageStore {
    servers: string[];
    server: string;
    apps: string[];
    app: string;
    events: Event[];
    total: number;
    page: number;
    sort: string;
    desc: boolean;
    filters: LogFilter[];
    error: string;
    loading: boolean;
}
