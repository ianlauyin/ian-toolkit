import {TodoPageContext} from "page/todo/context";
import {describe, expect, it, vi} from "vitest";

const fake = vi.hoisted(() => ({
    saved: null as unknown,
    failLoad: false,
    failSave: false,
    saves: [] as {name: string; data: unknown}[],
}));

vi.mock("util/ajax/api/page/load", () => ({
    pageLoadAjax: (): Promise<unknown> => (fake.failLoad ? Promise.reject(new Error("db down")) : Promise.resolve(fake.saved)),
}));

vi.mock("util/ajax/api/page/save", () => ({
    pageSaveAjax: (request: {name: string; data: unknown}): Promise<null> => {
        if (fake.failSave) {
            return Promise.reject(new Error("db down"));
        }
        fake.saves.push(request);
        return Promise.resolve(null);
    },
}));

const card = (title: string, detail = "", deadline = ""): {title: string; detail: string; deadline: string} => ({title, detail, deadline});
const titles = (todo: TodoPageContext, section: "pending" | "ongoing" | "reviewing"): string[] => todo.store.lists[section].map(item => item.title);

function setup(): void {
    fake.saved = null;
    fake.failLoad = false;
    fake.failSave = false;
    fake.saves = [];
}

describe(TodoPageContext, () => {
    it("shows the error when the load fails", async () => {
        setup();
        fake.failLoad = true;
        const todo = new TodoPageContext();
        await todo.load();
        expect(todo.store.loaded).toBe(false);
        expect(todo.store.error).toBe("Failed to load my TODOs: db down");
    });

    it("saves the full lists as todo-items on add", async () => {
        setup();
        fake.saved = {pending: [card("a")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.add("ongoing", {title: "  b  ", detail: " d ", deadline: "2026-12-01"});
        expect(fake.saves).toStrictEqual([{name: "todo-items", data: {pending: [card("a")], ongoing: [card("b", "d", "2026-12-01")], reviewing: []}}]);
    });

    it("does not add or change a TODO with an empty title", async () => {
        setup();
        fake.saved = {pending: [card("a")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.add("pending", {title: "   ", detail: "x", deadline: ""});
        await todo.edit("pending", 0, {title: "", detail: "x", deadline: ""});
        expect(fake.saves).toStrictEqual([]);
        expect(titles(todo, "pending")).toStrictEqual(["a"]);
    });

    it("edits the title, the detail and the deadline, and clears the deadline", async () => {
        setup();
        fake.saved = {pending: [card("a", "", "2026-12-01"), card("b")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.edit("pending", 0, {title: " c ", detail: " d ", deadline: ""});
        expect(todo.store.lists.pending).toStrictEqual([card("c", "d", ""), card("b")]);
    });

    it("removes a TODO", async () => {
        setup();
        fake.saved = {pending: [card("a"), card("b")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.remove("pending", 0);
        expect(titles(todo, "pending")).toStrictEqual(["b"]);
    });

    it("moves a TODO to a gap in the same column", async () => {
        setup();
        fake.saved = {pending: [card("a"), card("b"), card("c")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.move("pending", 0, "pending", 3);
        expect(titles(todo, "pending")).toStrictEqual(["b", "c", "a"]);
        await todo.move("pending", 2, "pending", 0);
        expect(titles(todo, "pending")).toStrictEqual(["a", "b", "c"]);
        await todo.move("pending", 1, "pending", 1);
        await todo.move("pending", 1, "pending", 2);
        expect(fake.saves).toHaveLength(2);
    });

    it("moves a TODO to a gap in another column and keeps its detail and deadline", async () => {
        setup();
        fake.saved = {pending: [card("a"), card("b", "d", "2026-12-01")], ongoing: [card("c")]};
        const todo = new TodoPageContext();
        await todo.load();
        await todo.move("pending", 1, "ongoing", 0);
        expect(todo.store.lists.ongoing).toStrictEqual([card("b", "d", "2026-12-01"), card("c")]);
        expect(titles(todo, "pending")).toStrictEqual(["a"]);
        await todo.move("ongoing", 0, "reviewing", 0);
        expect(titles(todo, "reviewing")).toStrictEqual(["b"]);
    });

    it("keeps the last saved lists when a save fails", async () => {
        setup();
        fake.saved = {pending: [card("a")]};
        const todo = new TodoPageContext();
        await todo.load();
        fake.failSave = true;
        await todo.add("pending", {title: "b", detail: "", deadline: ""});
        expect(titles(todo, "pending")).toStrictEqual(["a"]);
        expect(todo.store.error).toBe("Failed to save: db down");
    });
});
