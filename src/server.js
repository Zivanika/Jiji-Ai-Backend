import app from './app.js';
import config from './config/index.js';

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`Jiji Backend Server Started`);
  console.log('='.repeat(50));
  console.log(`Server running on port: ${PORT}`);
  console.log(`API Base URL: http://localhost:${PORT}/api`);
  console.log('='.repeat(50));
  console.log('\nAvailable Endpoints:');
  console.log(`   POST   /api/ask-jiji      - Ask Jiji a question`);
  console.log(`   GET    /api/health        - Health check`);
  console.log('='.repeat(50));
});

const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Closing server gracefully...`);
  
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

export default server;