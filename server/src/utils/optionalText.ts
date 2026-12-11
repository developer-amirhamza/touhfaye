// Optional text field: a non-empty trimmed string, null to clear, or
// undefined when the request didn't include it (leave unchanged on update).
export const optionalText = (value: unknown): string | null | undefined => {
    if (value === undefined) return undefined;
    return typeof value === "string" && value.trim() ? value.trim() : null;
};

export const textList = (value: unknown): string[] | undefined =>
    Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string" && !!v.trim()).map((v) => v.trim())
        : undefined;
