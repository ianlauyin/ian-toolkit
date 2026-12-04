import {describe, expect, it} from "vitest";
import {reportPath, reportTree} from "util/report";

describe(reportPath, () => {
    it("keeps the folders and encodes each part", () => {
        expect(reportPath("ian-work-center", "code changes/login/index.html")).toBe("/report-file/ian-work-center/code%20changes/login/index.html");
    });

    it("keeps the `/` of a repo name", () => {
        expect(reportPath("ian-framework/fe", "a.html")).toBe("/report-file/ian-framework/fe/a.html");
    });
});

describe(reportTree, () => {
    it("puts the files of one folder in one node at each depth", () => {
        const tree = reportTree([
            {path: "a/b/one.html", title: "One"},
            {path: "a/b/two.html", title: ""},
            {path: "a/three.html", title: ""},
            {path: "root.html", title: ""},
        ]);
        expect(tree.map(node => node.name)).toStrictEqual(["a", "root.html"]);
        expect(tree[0]?.children.map(node => node.name)).toStrictEqual(["b", "three.html"]);
        expect(tree[0]?.children[0]?.children).toStrictEqual([
            {name: "one.html", path: "a/b/one.html", title: "One", children: []},
            {name: "two.html", path: "a/b/two.html", title: "", children: []},
        ]);
    });
});
