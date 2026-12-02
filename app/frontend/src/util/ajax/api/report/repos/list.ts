import {ajax} from "ian-framework-fe";

export interface ReportReposListResponse {
    name: string;
    files: {
        path: string;
        title: string;
        updated: number;
    }[];
}

export function reportReposListAjax(): Promise<ReportReposListResponse[]> {
    return ajax("/report/repos", "GET");
}
