import { AuditLog } from '../../models/AuditLog';
import mongoose from 'mongoose';

export interface CreateAuditLogParams {
  userId?: string | mongoose.Types.ObjectId;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export const logAuditEvent = async (params: CreateAuditLogParams): Promise<void> => {
  try {
    await AuditLog.create({
      user: params.userId || null,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      details: params.details || {},
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      timestamp: new Date()
    });
  } catch (err: any) {
    console.error('[AuditLog Error] Failed to record audit log:', err.message);
  }
};
