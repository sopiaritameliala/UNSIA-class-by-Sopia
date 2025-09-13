import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'unsia-secret-key';

// Middleware
app.use(cors({
  origin: "http://localhost:5173", // URL frontend Vite
  credentials: true
}));

app.use(express.json());

// Routes
app.get("/api/health", (req, res) => {
  res.json({ message: "Server sehat 👍" });
});

// ==================== AUTHENTICATION ENDPOINTS ====================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validasi input
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    // Cek jika email sudah terdaftar
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'student'
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user data (tanpa password) + token
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({
      message: "Registration successful",
      user: userWithoutPassword,
      token
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Cari user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user data (tanpa password) + token
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      message: "Login successful",
      user: userWithoutPassword,
      token
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Middleware untuk verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// Middleware untuk admin only
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

// ==================== PUBLIC ROUTES ====================

app.get('/api/classes', async (req, res) => {
  try {
    console.log("Fetching classes..."); // Debug log
    const classes = await prisma.class.findMany({
      include: {
        _count: {
          select: { registrations: true }
        }
      }
    });

    const classesWithAvailableQuota = classes.map(cls => ({
      id: cls.id,
      title: cls.title,
      description: cls.description,
      totalQuota: cls.quota,
      availableQuota: cls.quota - cls._count.registrations,
      createdAt: cls.createdAt,
      updatedAt: cls.updatedAt
    }));

    res.json(classesWithAvailableQuota);
  } catch (error) {
    console.error("Error fetching classes:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ==================== PROTECTED ROUTES ====================

app.post('/api/register/:classId', authenticateToken, async (req, res) => {
  try {
    const { classId } = req.params;
    const userId = req.user.userId; // Dapatkan userId dari token

    // Check if class exists
    const classData = await prisma.class.findUnique({
      where: { id: parseInt(classId) },
      include: {
        _count: {
          select: { registrations: true }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Check if quota is available
    const availableQuota = classData.quota - classData._count.registrations;
    if (availableQuota <= 0) {
      return res.status(400).json({ error: "Class is full" });
    }

    // Check if user is already registered
    const existingRegistration = await prisma.registration.findFirst({
      where: {
        classId: parseInt(classId),
        userId: parseInt(userId)
      }
    });

    if (existingRegistration) {
      return res.status(400).json({ error: "Already registered for this class" });
    }

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        classId: parseInt(classId),
        userId: parseInt(userId),
        status: "registered"
      },
      include: {
        class: true,
        user: true
      }
    });

    res.json({ 
      message: "Registration successful", 
      registration 
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/users/:userId/registrations', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Validasi: user hanya bisa akses data sendiri
    if (parseInt(userId) !== req.user.userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const registrations = await prisma.registration.findMany({
      where: { 
        userId: parseInt(userId) 
      },
      include: {
        class: true
      }
    });

    res.json(registrations);
  } catch (error) {
    console.error("Error fetching user registrations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/classes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const classes = await prisma.class.findMany({
      include: {
        _count: {
          select: { registrations: true }
        },
        registrations: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });

    const classesWithDetails = classes.map(cls => ({
      id: cls.id,
      title: cls.title,
      description: cls.description,
      quota: cls.quota,
      availableQuota: cls.quota - cls._count.registrations,
      totalRegistrants: cls._count.registrations,
      registrants: cls.registrations.map(reg => ({
        id: reg.id,
        userName: reg.user.name,
        userEmail: reg.user.email,
        registeredAt: reg.createdAt
      })),
      createdAt: cls.createdAt,
      updatedAt: cls.updatedAt
    }));

    res.json(classesWithDetails);
  } catch (error) {
    console.error("Error fetching admin classes:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/admin/classes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, quota } = req.body;

    if (!title || !description || !quota) {
      return res.status(400).json({ error: "Title, description, and quota are required" });
    }

    const newClass = await prisma.class.create({
      data: {
        title,
        description,
        quota: parseInt(quota)
      }
    });

    res.json({ 
      message: "Class created successfully", 
      class: newClass 
    });
  } catch (error) {
    console.error("Error creating class:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put('/api/admin/classes/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, quota } = req.body;

    // Validasi: Cek jika kelas exists
    const existingClass = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: { registrations: true }
        }
      }
    });

    if (!existingClass) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Validasi: Kuota baru tidak boleh kurang dari jumlah peserta yang sudah daftar
    const currentRegistrants = existingClass._count.registrations;
    if (quota && parseInt(quota) < currentRegistrants) {
      return res.status(400).json({ 
        error: `Kuota tidak boleh kurang dari ${currentRegistrants} (jumlah peserta yang sudah terdaftar)` 
      });
    }

    const updatedClass = await prisma.class.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(quota && { quota: parseInt(quota) })
      }
    });

    res.json({ 
      message: "Class updated successfully", 
      class: updatedClass 
    });
  } catch (error) {
    console.error("Error updating class:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete('/api/admin/classes/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Hapus registrations terkait dulu
    await prisma.registration.deleteMany({
      where: { classId: parseInt(id) }
    });

    // Hapus class
    await prisma.class.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: "Class deleted successfully" });
  } catch (error) {
    console.error("Error deleting class:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: {
          select: { registrations: true }
        }
      }
    });

    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});