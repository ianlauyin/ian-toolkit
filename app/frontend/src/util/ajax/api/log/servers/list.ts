import {ajax} from "ian-framework-fe";

export function logServersListAjax(): Promise<string[]> {
    return ajax("/log/servers", "GET");
}
