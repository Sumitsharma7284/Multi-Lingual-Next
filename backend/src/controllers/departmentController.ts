import { Response, NextFunction } from 'express';
import { Department } from '../models/Department';
import { AuthenticatedRequest } from '../types';
import { logAuditEvent } from '../services/audit/auditService';

export const getDepartments = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('administrator', 'name email')
      .sort({ name: 1 });

    res.json({ success: true, count: departments.length, data: departments });
  } catch (error) {
    next(error);
  }
};

export const getDepartmentById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const department = await Department.findById(req.params.id).populate('administrator', 'name email');
    if (!department) {
      res.status(404).json({ success: false, message: 'Department not found' });
      return;
    }
    res.json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, code, description, administrator, contactEmail, phone } = req.body;

    const existing = await Department.findOne({
      $or: [{ code: code.toUpperCase() }, { name }]
    });

    if (existing) {
      res.status(409).json({ success: false, message: 'Department with this code or name already exists' });
      return;
    }

    const dept = await Department.create({
      name,
      code: code.toUpperCase(),
      description,
      administrator: administrator || null,
      contactEmail,
      phone,
      isActive: true
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DEPARTMENT_CREATED',
      resourceType: 'Department',
      resourceId: dept._id.toString(),
      details: { name: dept.name, code: dept.code }
    });

    res.status(201).json({ success: true, message: 'Department created successfully', data: dept });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) {
      res.status(404).json({ success: false, message: 'Department not found' });
      return;
    }

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DEPARTMENT_UPDATED',
      resourceType: 'Department',
      resourceId: dept._id.toString(),
      details: req.body
    });

    res.json({ success: true, message: 'Department updated successfully', data: dept });
  } catch (error) {
    next(error);
  }
};
