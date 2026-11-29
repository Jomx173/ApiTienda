import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AppError } from "../errors/AppError.js";
import { ACCESS_TOKEN_EXPIRATION_SECONDS, signAccessToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import { validateRequest } from "../middlewares/validateRequest.js";

const authRouter = Router();
const bcryptCost = 12;
const dummyPasswordHash = bcrypt.hashSync("Unused login fallback", bcryptCost);
const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
  password: z.string().min(1).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});
const registrationSchema = credentialsSchema.extend({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  password: credentialsSchema.shape.password.refine((value) => value.length >= 12),
});

authRouter.post("/register", validateRequest({ body: registrationSchema }), async (req, res) => {
  const { first_name, last_name, email, password } = res.locals.validated.body as z.infer<typeof registrationSchema>;
  const user = await prisma.users.create({
    data: { first_name, last_name, email, password_hash: await bcrypt.hash(password, bcryptCost) },
    select: { id: true, first_name: true, last_name: true, email: true },
  });

  res.status(201).json({ success: true, requestId: req.id, data: user });
});

authRouter.post("/login", validateRequest({ body: credentialsSchema }), async (req, res) => {
  const { email, password } = res.locals.validated.body as z.infer<typeof credentialsSchema>;
  const user = await prisma.users.findUnique({
    where: { email },
    select: { id: true, password_hash: true, status: true },
  });
  const passwordMatches = await bcrypt.compare(password, user?.password_hash ?? dummyPasswordHash);
  if (!user || user.status !== "active" || !passwordMatches) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const accessToken = signAccessToken(user.id);
  const now = new Date();
  const { count } = await prisma.users.updateMany({
    where: { id: user.id, status: "active", password_hash: user.password_hash },
    data: { last_login_at: now, updated_at: now },
  });
  if (count === 0) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  res.set("Cache-Control", "no-store").json({
    success: true,
    requestId: req.id,
    data: { accessToken, tokenType: "Bearer", expiresIn: ACCESS_TOKEN_EXPIRATION_SECONDS },
  });
});

export default authRouter;
