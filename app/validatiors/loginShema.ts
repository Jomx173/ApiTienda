import {z} from 'zod';

export const loginSchema = z.strictObject({
    email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email().max(255)),

    password: z.string().min(1, "La contraseña es Obligatoria"),

});

export type LoginSchema = z.infer<typeof loginSchema>;
export type LoginInput = LoginSchema;