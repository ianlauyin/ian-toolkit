export interface ReportNode {
    name: string;
    path: string;
    title: string;
    children: ReportNode[];
}

export const reportPath = (repo: string, path: string): string =>
    `/report-file/${[...repo.split("/"), ...path.split("/")]
        .filter(part => part)
        .map(encodeURIComponent)
        .join("/")}`;

export const reportTree = (files: {path: string; title: string}[]): ReportNode[] => {
    const root: ReportNode[] = [];
    for (const file of files) {
        const parts = file.path.split("/");
        let level = root;
        for (const [index, name] of parts.entries()) {
            const isFile = index === parts.length - 1;
            let node = isFile ? undefined : level.find(value => value.name === name && !value.path);
            if (!node) {
                node = {name, path: isFile ? file.path : "", title: isFile ? file.title : "", children: []};
                level.push(node);
            }
            level = node.children;
        }
    }
    return root;
};
