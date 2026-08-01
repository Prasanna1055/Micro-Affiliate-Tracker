const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { email, password, name, role, commissionRate, payoutEmail } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const assignedRole = role === 'ADMIN' ? 'ADMIN' : 'AFFILIATE';

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: assignedRole,
        commissionRate: commissionRate ? parseFloat(commissionRate) : (assignedRole === 'AFFILIATE' ? 10.00 : null),
        payoutEmail: payoutEmail || email,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        commissionRate: true,
        payoutEmail: true,
        createdAt: true,
      },
    });

    const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        commissionRate: user.commissionRate,
        payoutEmail: user.payoutEmail,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  return res.json({ user: req.user });
}

// GET /api/users (Admin only)
async function getUsers(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        commissionRate: true,
        payoutEmail: true,
        createdAt: true,
        _count: {
          select: { links: true, payouts: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ users });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/users/:id (Admin only)
async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, commissionRate, payoutEmail, isActive, role } = req.body;

    const dataToUpdate = {};
    if (name !== undefined) dataToUpdate.name = name;
    if (commissionRate !== undefined) dataToUpdate.commissionRate = parseFloat(commissionRate);
    if (payoutEmail !== undefined) dataToUpdate.payoutEmail = payoutEmail;
    if (isActive !== undefined) dataToUpdate.isActive = Boolean(isActive);
    if (role !== undefined && ['ADMIN', 'AFFILIATE'].includes(role)) dataToUpdate.role = role;

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        commissionRate: true,
        payoutEmail: true,
      },
    });

    return res.json({ message: 'User updated successfully', user: updatedUser });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe, getUsers, updateUser };
