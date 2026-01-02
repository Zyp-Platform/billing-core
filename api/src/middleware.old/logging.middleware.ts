import morgan from 'morgan';
import logger from '../utils/logger.js';
import { env } from '../config/env.js';

// Create a stream object with a 'write' function that will be used by morgan
const stream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

// Setup the logger middleware
export const loggingMiddleware =
  env.nodeEnv === 'development' ? morgan('dev', { stream }) : morgan('combined', { stream });
