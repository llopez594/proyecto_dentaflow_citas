import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models'

// POST /api/auth/login
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      res.status(400).json({ message: 'Email y contraseña son requeridos' })
      return
    }

    const user = await User.findOne({ where: { email } })
    if (!user) {
      res.status(401).json({ message: 'Credenciales incorrectas' })
      return
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      res.status(401).json({ message: 'Credenciales incorrectas' })
      return
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' } as jwt.SignOptions
    )

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    res.status(500).json({ message: 'Error en el servidor' })
  }
}

// GET /api/auth/me  (ruta protegida)
export async function me(req: Request & { userId?: number }, res: Response): Promise<void> {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'name', 'email', 'role'],
    })
    if (!user) {
      res.status(404).json({ message: 'Usuario no encontrado' })
      return
    }
    res.json(user)
  } catch {
    res.status(500).json({ message: 'Error en el servidor' })
  }
}
