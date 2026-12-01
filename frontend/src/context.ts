import {VersionChecker} from "ian-framework-fe";
import type {AppContextValue} from "./types";

export const createApp = (): AppContextValue => {
    const start = (): void => {
        VersionChecker.init({
            onUpdated: () => {
                VersionChecker.reload();
            },
        });
    };
    return {start};
};
