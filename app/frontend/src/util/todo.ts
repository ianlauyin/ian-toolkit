export interface TodoCard {
    title: string;
    detail: string;
    deadline: string;
}

export interface TodoLists {
    pending: TodoCard[];
    ongoing: TodoCard[];
    reviewing: TodoCard[];
}
