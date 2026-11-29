import { Router } from "express";
import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middlewares/authenticate.js";
import { rbacService } from "../services/rbacService.js";

const userRouter = Router();

userRouter.get("/me", authenticate, async (req, res) => {
  const { userId } = res.locals.auth as { userId: number };
  const user = await prisma.users.findUnique({
    where: { id: userId, status: "active" },
    select: { id: true, first_name: true, last_name: true, email: true, status: true },
  });
  if (!user) {
    throw new AppError("User is unavailable", 401, "USER_NOT_AVAILABLE");
  }

  const [roles, permissions] = await Promise.all([
    rbacService.getUserRoles(userId),
    rbacService.getUserPermissions(userId),
  ]);
  res.set("Cache-Control", "no-store").json({
    success: true,
    requestId: req.id,
    data: { ...user, roles, permissions },
  });
});

export default userRouter;
