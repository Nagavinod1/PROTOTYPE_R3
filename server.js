require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const { connectDatabase } = require('./src/config/db');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const hospitalRoutes = require('./src/routes/hospitalRoutes');
const bloodRoutes = require('./src/routes/bloodRoutes');
const userRoutes = require('./src/routes/userRoutes');

const app = express();
const port = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: process.env.MONGODB_URI ? 'mongodb-or-demo' : 'demo',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/blood-stocks', bloodRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

async function start() {
  await connectDatabase();

  app.listen(port, () => {
    console.log(`Hospital information system running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exitCode = 1;
});
