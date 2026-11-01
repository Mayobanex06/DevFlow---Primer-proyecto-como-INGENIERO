const positiveId = {
    type: "integer",
    minimum: 1
} as const;

export function idParamsSchema(...params: string[]) {
    return {
        type: "object",
        required: params,
        properties: Object.fromEntries(
            params.map(param => [param, positiveId])
        )
    } as const;
}

export function codeParamsSchema(
    param: string,
    values: readonly string[]
) {
    return {
        type: "object",
        required: [param],
        properties: {
            [param]: {
                type: "string",
                enum: values
            }
        }
    } as const;
}

export function uuidParamsSchema(param: string) {
    return {
        type: "object",
        required: [param],
        properties: {
            [param]: {
                type: "string",
                format: "uuid"
            }
        }
    } as const;
}