import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_dev_only';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const signToken = (id: string): string => {
  return jwt.sign({ id }, SECRET, { expiresIn: EXPIRES_IN } as jwt.SignOptions);
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, SECRET) as { id: string };
};
