export const reason = (error: unknown): string => (error instanceof Error ? error.message : "Unknown error");
