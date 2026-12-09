import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './config/openapi.js';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import incomeRoutes from './routes/incomeRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import transferRoutes from './routes/transferRoutes.js';
import debtRoutes from './routes/debtRoutes.js';
import savingsRoutes from './routes/savingsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(cors({ origin: config.clientOrigin, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/income', incomeRoutes);
  app.use('/api/budgets', budgetRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/wallets', walletRoutes);
  app.use('/api/transfers', transferRoutes);
  app.use('/api/debts', debtRoutes);
  app.use('/api/savings-goals', savingsRoutes);
  app.use('/api', dashboardRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.all('/api/*', notFoundHandler);

  // Serve the built Vue SPA when bundled into backend/public (e.g. single-container Render deploy)
  const staticDir =
    process.env.STATIC_DIR ||
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
  if (fs.existsSync(path.join(staticDir, 'index.html'))) {
    app.use(express.static(staticDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
