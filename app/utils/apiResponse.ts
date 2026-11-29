import type { Response } from "express";

export function successResponse<T>(
    res: Response,
    data: T,
    statusCode = 200,
    message = "operacion exitosa"
): Response {
    return res.status(statusCode).json({
        status: true,
        resquestId: res.req.id,
        message,
        data,
    });
}

export function noContentResponse(
    res: Response
): Response {
    return res.status(204).json({
    });
}