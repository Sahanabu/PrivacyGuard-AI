require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { initSocket } = require('./config/socket');
const { setSocketIO } = require('./services/alerts/alert.service');

const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);
const io = initSocket(server);
setSocketIO(io);

server.listen(PORT, () => {
  console.log(`PrivacyGuard AI Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`WebSocket: enabled`);
});
