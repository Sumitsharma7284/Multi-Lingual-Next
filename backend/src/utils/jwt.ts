import jwt from 'jsonwebtoken';
import { env } from '../config/environment';
import { IUserTokenPayload } from '../types';

export const generateToken = (payload: IUserTokenPayload): string => {
  // Validate expiresIn or default safely to '7d' to guard against malformed env values
  const rawExpires = (env.JWT_EXPIRES_IN || '').toString().trim();
  const validTimespan = /^\d+[smhdwy]?$/i.test(rawExpires) ? rawExpires : '7d';

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: validTimespan as any
  });
};

export const verifyToken = (token: string): IUserTokenPayload => {
  return jwt.verify(token, env.JWT_SECRET) as IUserTokenPayload;
};
