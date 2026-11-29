import jwt from 'jsonwebtoken';
import { env } from '../config/environment';
import { IUserTokenPayload } from '../types';

export const generateToken = (payload: IUserTokenPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any
  });
};

export const verifyToken = (token: string): IUserTokenPayload => {
  return jwt.verify(token, env.JWT_SECRET) as IUserTokenPayload;
};
