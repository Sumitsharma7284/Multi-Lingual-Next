import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { AuthenticatedRequest } from '../types';

export const getUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { role, department } = req.query;
    const filter: any = {};

    if (role) filter.role = role;
    if (department) filter.department = department;

    // If department admin, restrict to their department
    if (req.user?.role === 'DEPT_ADMIN' && req.user.department) {
      filter.department = req.user.department;
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .populate('department', 'name code')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.params.id)
      .select('-passwordHash')
      .populate('department', 'name code');

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, preferredLanguage, isActive, role, department } = req.body;
    const updates: any = {};

    if (name) updates.name = name;
    if (preferredLanguage) updates.preferredLanguage = preferredLanguage;
    
    // Only SUPER_ADMIN can change roles and departments arbitrarily
    if (req.user?.role === 'SUPER_ADMIN') {
      if (typeof isActive === 'boolean') updates.isActive = isActive;
      if (role) updates.role = role;
      if (department) updates.department = department;
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, { new: true })
      .select('-passwordHash')
      .populate('department', 'name code');

    if (!updatedUser) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({ success: true, message: 'User updated successfully', data: updatedUser });
  } catch (error) {
    next(error);
  }
};
