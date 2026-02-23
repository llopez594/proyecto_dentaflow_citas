import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  userId?: number
  userRole?: string
}

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token no proporcionado' })
    return
  }

  const token = authHeader.split(' ')[1]

  try {
    const secret = process.env.JWT_SECRET!
    const decoded = jwt.verify(token, secret) as { id: number; role: string }
    req.userId   = decoded.id
    req.userRole = decoded.role
    next()
  } catch {
    res.status(401).json({ message: 'Token inválido o expirado' })
  }
}
