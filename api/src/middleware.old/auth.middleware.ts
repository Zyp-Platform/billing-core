import { expressjwt } from 'express-jwt';
import { env } from '../config/env.js';

export const authenticateJWT = expressjwt({
  secret: env.jwt.secret,
  algorithms: ['HS256'],
  requestProperty: 'auth',
  getToken: (req) => {
    if (req.headers.authorization?.startsWith('Bearer ')) {
      return req.headers.authorization.substring(7);
    }
    return undefined;
  },
});
