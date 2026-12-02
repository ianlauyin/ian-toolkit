import {ajax} from "ian-framework-fe";

export interface TodoCardsListCard {
    title: string;
    detail: string;
    deadline: string;
}

export interface TodoCardsListResponse {
    pending: TodoCardsListCard[];
    ongoing: TodoCardsListCard[];
    reviewing: TodoCardsListCard[];
}

export function todoCardsListAjax(): Promise<TodoCardsListResponse> {
    return ajax("/todo/cards", "GET");
}
