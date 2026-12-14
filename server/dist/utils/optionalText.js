"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.textList = exports.optionalText = void 0;
// Optional text field: a non-empty trimmed string, null to clear, or
// undefined when the request didn't include it (leave unchanged on update).
const optionalText = (value) => {
    if (value === undefined)
        return undefined;
    return typeof value === "string" && value.trim() ? value.trim() : null;
};
exports.optionalText = optionalText;
const textList = (value) => Array.isArray(value)
    ? value.filter((v) => typeof v === "string" && !!v.trim()).map((v) => v.trim())
    : undefined;
exports.textList = textList;
