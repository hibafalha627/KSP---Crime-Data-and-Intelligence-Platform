import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma/client';

const secret = process.env.JWT_SECRET || 'fallback_secret';
const tokenExpiration = '8h';

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  const user = await prisma.user.findUnique({
    where: { username },
    include: { role: true },
  });
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  const matched = await bcrypt.compare(password, user.passwordHash);
  if (!matched) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: tokenExpiration });
  return res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role.name,
    },
  });
};

export const register = async (req: Request, res: Response) => {
  const { username, email, password, fullName, roleName } = req.body;
  if (!username || !email || !password || !fullName || !roleName) {
    return res.status(400).json({ message: 'All registration fields are required.' });
  }

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) {
    return res.status(400).json({ message: 'Invalid role.' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
      fullName,
      roleId: role.id,
    },
  });

  return res.status(201).json({
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: role.name,
  });
};
