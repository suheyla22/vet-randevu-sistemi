import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, TokenPayload } from "../lib/jwt";
import { prisma } from "../lib/prisma";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Yetkilendirme başlığı eksik" });
  }

  const token = authHeader.slice("Bearer ".length);
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    return res.status(401).json({ error: "Geçersiz veya süresi dolmuş access token" });
  }
}

export function requireRole(...roles: TokenPayload["role"][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Bu işlem için yetkiniz yok" });
    }
    next();
  };
}

// isAdmin bayrağı JWT'de tutulmaz (token üretildikten sonra değişebilir), bu yüzden her istekte DB'den kontrol edilir
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Giriş gerekli" });
  }
  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  if (!user?.isAdmin) {
    return res.status(403).json({ error: "Bu işlem için admin yetkisi gerekiyor" });
  }
  next();
}
