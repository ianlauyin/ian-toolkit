import {type Accessor, For, onSettled, Show} from "solid-js";
import {TodoPageContext} from "./context";
import type {Card, Section} from "./type";
import "./index.css";
import type {JSX} from "@solidjs/web";
import type {TodoCard} from "util/todo";

const TITLES: Record<Section, string> = {pending: "Pending", ongoing: "Ongoing", reviewing: "Reviewing"};

export function TodoPage(): JSX.Element {
    const page = new TodoPageContext();
    let board: HTMLDivElement | undefined;
    let addDialog: HTMLDialogElement | undefined;
    let addForm: HTMLFormElement | undefined;
    let addTitle: HTMLInputElement | undefined;
    let addDetail: HTMLTextAreaElement | undefined;
    let addDeadline: HTMLInputElement | undefined;
    let dragFrom: {section: Section; index: number} | null = null;
    let dropTo: Gap | null = null;

    onSettled(() => {
        page.load();
    });

    function clearDropMarks(): void {
        for (const row of board?.querySelectorAll(".todo-page-card") ?? []) {
            row.classList.remove("todo-page-before", "todo-page-after");
        }
        for (const section of board?.querySelectorAll(".todo-page-section") ?? []) {
            section.classList.remove("todo-page-drop-end");
        }
    }

    function column(section: Section): JSX.Element {
        return (
            <SectionColumn
                section={section}
                items={page.store.lists[section]}
                loaded={page.store.loaded}
                editing={page.store.editing?.section === section ? page.store.editing : null}
                onEdit={(index: number): void => page.setEditing({section, index})}
                onDelete={(index: number, title: string): void => {
                    if (window.confirm(`Delete "${title}"?`)) {
                        page.remove(section, index);
                    }
                }}
                onSave={(index: number, fields: TodoCard): void => {
                    page.edit(section, index, fields);
                    page.setEditing(null);
                }}
                onCancel={(): void => page.setEditing(null)}
                onDragStart={(index: number): void => {
                    dragFrom = {section, index};
                }}
                onDragEnd={(): void => {
                    dragFrom = null;
                    dropTo = null;
                    clearDropMarks();
                }}
                onGap={(gap: Gap): void => {
                    dropTo = gap;
                }}
                onDrop={(): void => {
                    if (dragFrom !== null && dropTo !== null) {
                        page.move(dragFrom.section, dragFrom.index, dropTo.section, dropTo.gap);
                    }
                    dragFrom = null;
                    dropTo = null;
                    clearDropMarks();
                }}
                dragReady={(): boolean => dragFrom !== null}
                clearDropMarks={clearDropMarks}
            />
        );
    }

    function openAdd(): void {
        if (!page.store.loaded) {
            return;
        }
        addForm?.reset();
        addDialog?.showModal();
        addTitle?.focus();
    }

    function submitAdd(event: SubmitEvent): void {
        event.preventDefault();
        page.add("pending", {
            title: addTitle?.value ?? "",
            detail: addDetail?.value ?? "",
            deadline: addDeadline?.value ?? "",
        });
        addDialog?.close();
    }

    return (
        <div id="todo-page" class="todo-page" ref={board}>
            <div class="todo-page-header">
                <h1>TODO</h1>
                <button class="g-button add-open" type="button" aria-disabled={page.store.loaded ? "false" : "true"} onClick={openAdd}>
                    Add
                </button>
            </div>
            <p class="todo-page-error" hidden={!page.store.error}>
                {page.store.error}
            </p>
            <div class="todo-page-board">
                {column("pending")}
                {column("ongoing")}
                {column("reviewing")}
            </div>
            <dialog
                class="todo-page-add-dialog"
                ref={addDialog}
                onClick={(event: MouseEvent & {currentTarget: HTMLDialogElement; target: Element}): void => {
                    if (event.target === addDialog) {
                        addDialog?.close();
                    }
                }}
            >
                <form class="todo-page-add-form" ref={addForm} onSubmit={submitAdd}>
                    <h2>New TODO</h2>
                    <input class="g-text-input todo-page-title" type="text" autocomplete="off" placeholder="Title" required ref={addTitle} />
                    <textarea class="g-text-input todo-page-detail" rows={4} placeholder="Detail" ref={addDetail} />
                    <label class="todo-page-deadline">
                        Deadline (optional) <input class="g-text-input" type="date" ref={addDeadline} />
                    </label>
                    <span class="todo-page-actions">
                        <button
                            class="g-button g-danger cancel"
                            type="button"
                            onClick={(): void => {
                                addDialog?.close();
                            }}
                        >
                            Cancel
                        </button>
                        <button class="g-button" type="submit">
                            Add
                        </button>
                    </span>
                </form>
            </dialog>
        </div>
    );
}

interface Gap {
    section: Section;
    gap: number;
}

function SectionColumn(props: {
    section: Section;
    items: Card[];
    loaded: boolean;
    editing: {section: Section; index: number} | null;
    onEdit: (index: number) => void;
    onDelete: (index: number, title: string) => void;
    onSave: (index: number, fields: Card) => void;
    onCancel: () => void;
    onDragStart: (index: number) => void;
    onDragEnd: () => void;
    onGap: (gap: Gap) => void;
    onDrop: () => void;
    dragReady: () => boolean;
    clearDropMarks: () => void;
}): JSX.Element {
    let view: HTMLElement | undefined;

    return (
        <section
            class="todo-page-section"
            ref={view}
            onDragOver={(event: DragEvent & {currentTarget: HTMLElement; target: Element}): void => {
                if (!props.dragReady() || (event.target as HTMLElement).closest(".todo-page-card")) {
                    return;
                }
                event.preventDefault();
                props.onGap({section: props.section, gap: props.items.length});
                props.clearDropMarks();
                view?.classList.add("todo-page-drop-end");
            }}
            onDrop={(event: DragEvent & {currentTarget: HTMLElement; target: Element}): void => {
                event.preventDefault();
                props.onDrop();
            }}
        >
            <h2>{TITLES[props.section]}</h2>
            <ul class="todo-page-list" hidden={!props.loaded || props.items.length === 0}>
                <For each={props.items}>
                    {(item: Card, index: Accessor<number>): JSX.Element => (
                        <Show
                            when={props.editing?.section === props.section && props.editing.index === index()}
                            fallback={
                                <CardRow
                                    item={item}
                                    onEdit={(): void => props.onEdit(index())}
                                    onDelete={(): void => props.onDelete(index(), item.title)}
                                    onDragStart={(): void => props.onDragStart(index())}
                                    onDragEnd={props.onDragEnd}
                                    onGap={(isAfter: boolean): void => props.onGap({section: props.section, gap: index() + (isAfter ? 1 : 0)})}
                                    dragReady={props.dragReady}
                                    clearDropMarks={props.clearDropMarks}
                                />
                            }
                        >
                            <EditCard item={item} onSave={(fields: TodoCard): void => props.onSave(index(), fields)} onCancel={props.onCancel} />
                        </Show>
                    )}
                </For>
            </ul>
            <div class="todo-page-drop-zone">Drop a card here</div>
        </section>
    );
}

function CardRow(props: {
    item: Card;
    onEdit: () => void;
    onDelete: () => void;
    onDragStart: () => void;
    onDragEnd: () => void;
    onGap: (after: boolean) => void;
    dragReady: () => boolean;
    clearDropMarks: () => void;
}): JSX.Element {
    let row: HTMLLIElement | undefined;

    return (
        <li
            class="todo-page-card"
            ref={row}
            onDragStart={(event: DragEvent & {currentTarget: HTMLLIElement; target: Element}): void => {
                event.dataTransfer?.setData("text/plain", props.item.title);
                if (event.dataTransfer) {
                    event.dataTransfer.effectAllowed = "move";
                }
                props.onDragStart();
                row?.classList.add("todo-page-dragging");
            }}
            onDragOver={(event: DragEvent & {currentTarget: HTMLLIElement; target: Element}): void => {
                if (!(props.dragReady() && row)) {
                    return;
                }
                event.preventDefault();
                const box = row.getBoundingClientRect();
                const isAfter = event.clientY > box.top + box.height / 2;
                props.onGap(isAfter);
                props.clearDropMarks();
                row.classList.add(isAfter ? "todo-page-after" : "todo-page-before");
            }}
            onDragEnd={(): void => {
                if (row) {
                    row.draggable = false;
                }
                row?.classList.remove("todo-page-dragging");
                props.onDragEnd();
            }}
        >
            <div
                class="todo-page-handle"
                title="Drag to reorder or move"
                onMouseDown={(): void => {
                    if (row) {
                        row.draggable = true;
                    }
                }}
                onMouseUp={(): void => {
                    if (row) {
                        row.draggable = false;
                    }
                }}
            >
                ⋮⋮⋮
            </div>
            <div class="todo-page-body">
                <span class="todo-page-title">{props.item.title}</span>
                <p class="todo-page-detail" hidden={!props.item.detail}>
                    {props.item.detail}
                </p>
                <p class="todo-page-deadline" hidden={!props.item.deadline}>
                    Deadline: {props.item.deadline}
                </p>
                <span class="todo-page-actions">
                    <button class="g-button g-small" type="button" onClick={props.onEdit}>
                        Edit
                    </button>
                    <button class="g-button g-small g-danger" type="button" onClick={props.onDelete}>
                        Delete
                    </button>
                </span>
            </div>
        </li>
    );
}

function EditCard(props: {item: Card; onSave: (fields: Card) => void; onCancel: () => void}): JSX.Element {
    let title: HTMLInputElement | undefined;
    let detail: HTMLTextAreaElement | undefined;
    let deadline: HTMLInputElement | undefined;

    function fields(): Card {
        return {title: title?.value ?? "", detail: detail?.value ?? "", deadline: deadline?.value ?? ""};
    }

    function onKeyDown(event: KeyboardEvent): void {
        if (event.key === "Enter" && event.target !== detail) {
            props.onSave(fields());
        }
        if (event.key === "Escape") {
            props.onCancel();
        }
    }

    return (
        <li class="todo-page-edit-card" onKeyDown={onKeyDown}>
            <input
                class="g-text-input todo-page-title"
                type="text"
                autocomplete="off"
                placeholder="Title"
                ref={(element: HTMLInputElement): void => {
                    title = element;
                    element.value = props.item.title;
                    element.focus();
                }}
            />
            <textarea
                class="g-text-input todo-page-detail"
                rows={3}
                placeholder="Detail"
                ref={(element: HTMLTextAreaElement): void => {
                    detail = element;
                    element.value = props.item.detail;
                }}
            />
            <label class="todo-page-deadline">
                Deadline (optional){" "}
                <input
                    class="g-text-input"
                    type="date"
                    ref={(element: HTMLInputElement): void => {
                        deadline = element;
                        element.value = props.item.deadline;
                    }}
                />
            </label>
            <span class="todo-page-actions">
                <button class="g-button g-small" type="button" onClick={(): void => props.onSave(fields())}>
                    Save
                </button>
                <button class="g-button g-small g-danger" type="button" onClick={props.onCancel}>
                    Cancel
                </button>
            </span>
        </li>
    );
}
