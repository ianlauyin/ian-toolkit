import {useLocation, useNavigate} from "@solidjs/router";
import {createEffect, For} from "solid-js";
import type {JSX} from "@solidjs/web";

import "./index.css";

const PAGES = [
    {path: "/todo", title: "TODO"},
    {path: "/reports", title: "Report"},
    {path: "/logs", title: "Logs"},
];

export interface Props {
    children?: JSX.Element;
}

export function Shell(props: Props): JSX.Element {
    const location = useLocation();
    const navigate = useNavigate();

    createEffect(
        () => location.pathname,
        pathname => {
            document.title = PAGES.find(page => page.path === pathname)?.title ?? "Ian Work Center";
        }
    );

    const open = (event: MouseEvent, path: string): void => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
            return;
        }
        event.preventDefault();
        if (location.pathname === path) {
            return;
        }
        navigate(path);
    };

    return (
        <div class="g-shell">
            <nav class="g-nav">
                <For each={PAGES}>
                    {(page: {path: string; title: string}): JSX.Element => (
                        <a
                            href={page.path}
                            class={{"g-on": location.pathname === page.path}}
                            onClick={(event: MouseEvent & {currentTarget: HTMLAnchorElement; target: Element}): void => open(event, page.path)}
                        >
                            {page.title}
                        </a>
                    )}
                </For>
            </nav>
            <main>{props.children}</main>
        </div>
    );
}
