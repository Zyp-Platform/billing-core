export interface JWTPayload {
  userId: string;
  role: 'user' | 'admin';
  iat?: number;
  exp?: number;
}

export interface AuthRequest {
  auth?: JWTPayload;
}
