import {PageContext} from "ian-framework-fe";
import {flush} from "solid-js";
import {logAppsListAjax} from "util/ajax/api/log/apps/list";
import {logEventsListAjax} from "util/ajax/api/log/events/list";
import {logServersListAjax} from "util/ajax/api/log/servers/list";
import {reason} from "util/error";
import type {LogPageStore} from "./type";

const initialState: LogPageStore = {
    servers: [],
    server: "",
    apps: [],
    app: "",
    events: [],
    total: 0,
    page: 1,
    sort: "ts",
    desc: true,
    filters: [],
    error: "",
    loading: false,
};

type Stale = () => boolean;

export const PAGE_SIZE = 100;

export class LogPageContext extends PageContext<LogPageStore> {
    protected readonly name = "log";
    readonly store = this.state;
    private readonly setStore = this.setState;
    private request = 0;

    constructor() {
        super(structuredClone(initialState));
    }

    load(): Promise<void> {
        return this.run(async stale => {
            const servers = await logServersListAjax();
            if (stale()) {
                return;
            }
            this.setStore(state => {
                state.servers = servers;
            });
            await this.loadApps(servers.includes(this.store.server) ? this.store.server : (servers[0] ?? ""), this.store.app, stale);
        });
    }

    openServer(server: string): Promise<void> {
        return this.run(stale => this.loadApps(server, "", stale));
    }

    openApp(app: string): Promise<void> {
        return this.run(stale => this.loadEvents(app, 1, stale));
    }

    openPage(page: number): Promise<void> {
        return this.run(stale => this.loadEvents(this.store.app, page, stale));
    }

    sortBy(field: string): Promise<void> {
        this.setStore(state => {
            state.desc = state.sort === field && !state.desc;
            state.sort = field;
        });
        return this.openPage(1);
    }

    addFilter(field: string, value: string): Promise<void> {
        this.setStore(state => {
            state.filters = [...state.filters.filter(filter => filter.field !== field), {field, value}];
        });
        return this.openPage(1);
    }

    removeFilter(index: number): Promise<void> {
        this.setStore(state => {
            state.filters.splice(index, 1);
        });
        return this.openPage(1);
    }

    private async run(work: (stale: Stale) => Promise<void>): Promise<void> {
        this.request += 1;
        const id = this.request;
        const stale: Stale = () => id !== this.request;
        this.setStore(state => {
            state.loading = true;
            state.error = "";
        });
        flush();
        try {
            await work(stale);
        } catch (error) {
            if (!stale()) {
                this.setStore(state => {
                    state.error = `Failed to load the logs: ${reason(error)}`;
                });
            }
        }
        if (!stale()) {
            this.setStore(state => {
                state.loading = false;
            });
        }
        flush();
    }

    private async loadApps(server: string, app: string, stale: Stale): Promise<void> {
        if (server !== this.store.server) {
            this.setStore(state => {
                state.server = server;
                state.apps = [];
                state.app = "";
                state.events = [];
                state.total = 0;
            });
            flush();
        }
        if (!server) {
            return;
        }
        const apps = await logAppsListAjax({server});
        if (stale()) {
            return;
        }
        this.setStore(state => {
            state.apps = apps;
        });
        const open = apps.includes(app) ? app : (apps[0] ?? "");
        await this.loadEvents(open, open === this.store.app ? this.store.page : 1, stale);
    }

    private async loadEvents(app: string, page: number, stale: Stale): Promise<void> {
        this.setStore(state => {
            if (app !== state.app) {
                state.app = app;
                state.events = [];
                state.total = 0;
            }
            state.page = page;
        });
        flush();
        if (!app) {
            return;
        }
        const {server, sort, desc, filters} = this.store;
        const result = await logEventsListAjax({server, app, page, sort, desc, filters: JSON.stringify(filters)});
        if (stale()) {
            return;
        }
        this.setStore(state => {
            state.events = result.events;
            state.total = result.total;
        });
    }
}
