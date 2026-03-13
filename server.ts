import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Mock Database in memory for the backend
  const users = [
    { id: '1', name: 'System Admin', username: 'admin', email: 'admin@voltflow.com', password: 'admin123', role: 'ADMIN' },
    { id: '2', name: 'John Doe', username: 'johndoe', email: 'john@example.com', password: 'user123', role: 'USER' },
  ];

  const bills = [
    { id: 'B101', userId: '2', month: 'October 2024', amount: 1875, status: 'PAID', dueDate: '2024-11-10' },
    { id: 'B102', userId: '2', month: 'November 2024', amount: 2775, status: 'PAID', dueDate: '2024-12-10' },
    { id: 'B103', userId: '2', month: 'December 2024', amount: 2475, status: 'UNPAID', dueDate: '2025-01-10' },
  ];

  // API Routes
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  });

  app.post('/api/register', (req, res) => {
    const { name, username, email, password } = req.body;
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      username,
      email,
      password,
      role: 'USER'
    };
    users.push(newUser);
    res.json({ success: true, user: newUser });
  });

  app.get('/api/bills/:userId', (req, res) => {
    const { userId } = req.params;
    const userBills = bills.filter(b => b.userId === userId);
    res.json(userBills);
  });

  app.post('/api/pay', (req, res) => {
    const { billId, userId, mode } = req.body;
    const billIndex = bills.findIndex(b => b.id === billId && b.userId === userId);
    if (billIndex !== -1) {
      bills[billIndex].status = 'PAID';
      res.json({ success: true, message: 'Payment successful' });
    } else {
      res.status(404).json({ success: false, message: 'Bill not found' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
