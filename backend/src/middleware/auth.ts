import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function requireAuth(request: Request, response: Response, next: NextFunction) {
  const header = request.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    response.status(401).json({ message: "يتطلب هذا الطلب تسجيل الدخول." });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub: string;
      username: string;
      guildIds: string[];
    };

    request.auth = {
      userId: payload.sub,
      username: payload.username,
      guildIds: payload.guildIds
    };

    next();
  } catch {
    response.status(401).json({ message: "رمز الجلسة غير صالح أو منتهي الصلاحية." });
  }
}

