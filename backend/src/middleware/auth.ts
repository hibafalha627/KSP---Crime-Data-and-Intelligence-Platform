import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../prisma/client';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    username: string;
    email: string;
  };
}

const secret = process.env.JWT_SECRET || 'fallback_secret';

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, secret) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: { select: { name: true } },
      },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid token user' });
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.name,
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token verification failed' });
  }
};

export const authorize = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
