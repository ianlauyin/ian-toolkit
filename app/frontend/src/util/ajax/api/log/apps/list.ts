import {ajax} from "ian-framework-fe";

export interface LogAppsListRequest {
    server: string;
}

export function logAppsListAjax(request: LogAppsListRequest): Promise<string[]> {
    return ajax("/log/apps", "GET", request);
}
