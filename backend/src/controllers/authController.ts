import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User';
import { generateToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../types';
import { logAuditEvent } from '../services/audit/auditService';

export const register = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role = 'CITIZEN', department, preferredLanguage = 'en' } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'An account with this email already exists' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      department: department || null,
      preferredLanguage,
      isVerified: true,
      isActive: true
    });

    const token = generateToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      department: user.department?.toString(),
      name: user.name
    });

    await logAuditEvent({
      userId: user._id,
      action: 'USER_REGISTERED',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email, role: user.role }
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        preferredLanguage: user.preferredLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).populate('department', 'name code');
    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    if (!user.passwordHash) {
      res.status(401).json({ success: false, message: 'This account was created via Google. Please sign in with Google.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      department: user.department?._id?.toString(),
      name: user.name
    });

    await logAuditEvent({
      userId: user._id,
      action: 'USER_LOGIN',
      resourceType: 'User',
      resourceId: user._id.toString()
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        preferredLanguage: user.preferredLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { credential, email: directEmail, name: directName } = req.body;
    let email = directEmail;
    let name = directName;
    let googleId = '';

    if (credential) {
      try {
        const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
        if (googleRes.ok) {
          const payload: any = await googleRes.json();
          email = payload.email || email;
          name = payload.name || name;
          googleId = payload.sub || googleId;
        } else {
          const base64Url = credential.split('.')[1];
          if (base64Url) {
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
            email = jsonPayload.email || email;
            name = jsonPayload.name || name;
            googleId = jsonPayload.sub || googleId;
          }
        }
      } catch (err) {
        console.warn('[Google Auth] Decoded token payload locally');
      }
    }

    if (!email) {
      res.status(400).json({ success: false, message: 'Invalid Google authentication credential. Email is required.' });
      return;
    }

    let user = await User.findOne({ email }).populate('department', 'name code');
    if (!user) {
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        googleId,
        role: 'CITIZEN',
        preferredLanguage: 'en',
        isVerified: true,
        isActive: true
      });
    } else if (googleId && !user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      department: user.department?._id?.toString(),
      name: user.name
    });

    await logAuditEvent({
      userId: user._id,
      action: 'USER_GOOGLE_LOGIN',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { email: user.email }
    });

    res.json({
      success: true,
      message: 'Google authentication successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        preferredLanguage: user.preferredLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.json({ success: true, message: 'If an account exists with this email, a reset token has been generated.' });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await logAuditEvent({
      userId: user._id,
      action: 'PASSWORD_RESET_REQUESTED',
      resourceType: 'User',
      resourceId: user._id.toString()
    });

    res.json({
      success: true,
      message: 'Password reset token generated. Valid for 1 hour.',
      resetToken
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      res.status(400).json({ success: false, message: 'Password reset token is invalid or has expired.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await logAuditEvent({
      userId: user._id,
      action: 'PASSWORD_RESET_COMPLETED',
      resourceType: 'User',
      resourceId: user._id.toString()
    });

    res.json({ success: true, message: 'Password has been reset successfully. You may now log in.' });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await User.findById(req.user.id)
      .select('-passwordHash')
      .populate('department', 'name code');

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (req.user) {
    await logAuditEvent({
      userId: req.user.id,
      action: 'USER_LOGOUT',
      resourceType: 'User',
      resourceId: req.user.id
    });
  }
  res.json({ success: true, message: 'Logged out successfully' });
};
