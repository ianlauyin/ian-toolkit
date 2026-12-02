import type {ReportReposListResponse} from "util/ajax/api/report/repos/list";

export type Repo = ReportReposListResponse;

export interface ReportPageStore {
    repos: Repo[];
    message: string;
    failed: boolean;
    loading: boolean;
    repo: string;
    selected: string;
}
