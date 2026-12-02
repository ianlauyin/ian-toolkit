import {LogPageContext} from "page/log/context";
import {describe, expect, it, vi} from "vitest";

const fake = vi.hoisted(() => ({
    fail: false,
    requests: [] as unknown[],
    opened: [] as unknown[],
    total: 0,
    events: [] as unknown[],
}));

vi.mock("util/ajax/api/log/servers/list", () => ({
    logServersListAjax: (): Promise<string[]> => Promise.resolve(["s1", "s2"]),
}));

vi.mock("util/ajax/api/log/apps/list", () => ({
    logAppsListAjax: (request: {server: string}): Promise<string[]> => (fake.fail ? Promise.reject(new Error("db down")) : Promise.resolve([`${request.server}-a`, `${request.server}-b`])),
}));

vi.mock("util/ajax/api/log/events/list", () => ({
    logEventsListAjax: (request: {server: string; app: string}): Promise<unknown> => {
        fake.requests.push(request);
        fake.opened.push({server: request.server, app: request.app});
        return Promise.resolve({total: fake.total, events: fake.events});
    },
}));

const event = (id: number): {id: string} => ({id: String(id)});

function setup(events: unknown[] = []): void {
    fake.fail = false;
    fake.requests = [];
    fake.opened = [];
    fake.total = events.length;
    fake.events = events;
}

describe(LogPageContext, () => {
    it("opens the first server and its first app", async () => {
        setup([event(2), event(1)]);
        const page = new LogPageContext();
        await page.load();
        expect(page.state.servers).toStrictEqual(["s1", "s2"]);
        expect(page.state.apps).toStrictEqual(["s1-a", "s1-b"]);
        expect([page.state.server, page.state.app]).toStrictEqual(["s1", "s1-a"]);
        expect(page.state.events).toHaveLength(2);
        expect(page.state.total).toBe(2);
        expect(fake.requests).toStrictEqual([{server: "s1", app: "s1-a", page: 1, sort: "ts", desc: true, filters: "[]"}]);
    });

    it("opens the first app of another server", async () => {
        setup();
        const page = new LogPageContext();
        await page.load();
        await page.openApp("s1-b");
        await page.openServer("s2");
        expect(fake.opened).toStrictEqual([
            {server: "s1", app: "s1-a"},
            {server: "s1", app: "s1-b"},
            {server: "s2", app: "s2-a"},
        ]);
    });

    it("keeps the open app and the open page on a sync", async () => {
        setup();
        const page = new LogPageContext();
        await page.load();
        await page.openApp("s1-b");
        await page.openPage(3);
        await page.load();
        expect(fake.requests.at(-1)).toMatchObject({server: "s1", app: "s1-b", page: 3});
    });

    it("opens page 1 on a new sort or a new filter", async () => {
        setup();
        const page = new LogPageContext();
        await page.load();
        await page.openPage(2);
        await page.sortBy("level");
        expect(fake.requests.at(-1)).toMatchObject({page: 1, sort: "level", desc: false});
        await page.sortBy("level");
        expect(fake.requests.at(-1)).toMatchObject({sort: "level", desc: true});
        await page.openPage(2);
        await page.addFilter("level", "warn");
        await page.addFilter("level", "error");
        await page.addFilter("context.ip", "1.1");
        expect(fake.requests.at(-1)).toMatchObject({page: 1, filters: '[{"field":"level","value":"error"},{"field":"context.ip","value":"1.1"}]'});
        await page.removeFilter(0);
        expect(fake.requests.at(-1)).toMatchObject({filters: '[{"field":"context.ip","value":"1.1"}]'});
    });

    it("shows the error when a load fails", async () => {
        setup();
        fake.fail = true;
        const page = new LogPageContext();
        await page.load();
        expect(page.state.error).toBe("Failed to load the logs: db down");
        expect(page.state.loading).toBe(false);
    });
});
