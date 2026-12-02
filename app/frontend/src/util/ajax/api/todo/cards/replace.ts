import {ajax} from "ian-framework-fe";
import type {TodoCardsListResponse} from "./list";

export type TodoCardsReplaceRequest = TodoCardsListResponse;

export function todoCardsReplaceAjax(request: TodoCardsReplaceRequest): Promise<null> {
    return ajax("/todo/cards", "PUT", request);
}
