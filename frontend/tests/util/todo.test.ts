import {describe, expect, it} from "vitest";
import {normalize} from "util/todo";

const card = (title: string, detail = "", deadline = ""): {title: string; detail: string; deadline: string} => ({title, detail, deadline});

describe(normalize, () => {
    it("returns three empty lists when there is no data", () => {
        expect(normalize(null)).toStrictEqual({pending: [], ongoing: [], reviewing: []});
    });

    it("fills the missing detail and deadline", () => {
        expect(normalize({ongoing: [{title: "a"}]}).ongoing).toStrictEqual([card("a")]);
    });

    it("loads the old lists as pending, with text as title", () => {
        const lists = normalize({important: [{text: "a"}], pending: [{text: "b"}]});
        expect(lists.pending).toStrictEqual([card("a"), card("b")]);
        expect(normalize({items: [{text: "c"}]}).pending).toStrictEqual([card("c")]);
    });
});
