import bcrypt from "bcryptjs";
import {prisma} from "../lib/prisma.ts";
import type {RegisterInput} from "../validators/registerSchema.ts";
import type {LoginInput} from "../validators/loginSchema.ts";
import {singAccessToken, ACCESS_TOKEN_EXPIRES_IN,} from "../lib/jwt.ts";
import { stat } from "node:fs";

export async function registerCustomer(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.$transaction(async (tx) => {
    const customerRole = await tx.roles.findUnique({
      where: {name: "customer"},
      select: {id: true, status: true},
    });

    if (!customerRole || customerRole.status !== "active") {
      throw new Error("El rol customer no esta disponible");
    }

    const user = await tx.users.create({
      data: {
        first_name: input.first_name,
        last_name: input.last_name,
        email: input.email,
        password_hash: passwordHash,
        phone: input.phone ?? null,
        status: "active",
      },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        created_at: true,
      }
    });

    await tx.user_roles.create({
      data: {
        user_id: user.id,
        role_id: customerRole.id,
        },
    });

    return{
        ...user,
        role: "customer",
    };

  });

  export async function loginuser(input: LoginInput) {
    const user = await prisma.users.findUnique({
        where: {
            email: input.email,
        },
        select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            password_hash: true,
            status: true,
            user_roles: {
                where: {
                    roles: {
                        status: "active",
                    },
                },
                select: {
                    roles: {
                        select: {
                            name: true,
                        },  
                    },
                },
            },
        },
    });

 },