import { Notification, NotificationType } from '../../models/Notification';
import { emitToUser, emitToRole, emitToDepartment } from '../../sockets/socketManager';
import mongoose from 'mongoose';

export interface SendNotificationParams {
  userId: string | mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  relatedDocumentId?: string | mongoose.Types.ObjectId;
  metadata?: Record<string, any>;
}

export const createNotification = async (params: SendNotificationParams) => {
  try {
    const notification = await Notification.create({
      user: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      relatedDocument: params.relatedDocumentId || null,
      metadata: params.metadata || {},
      read: false
    });

    // Push real-time notification to user socket room
    emitToUser(params.userId.toString(), 'notification:new', {
      id: notification._id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      relatedDocument: notification.relatedDocument,
      createdAt: notification.createdAt
    });

    return notification;
  } catch (error: any) {
    console.error('[Notification Error] Failed to create notification:', error.message);
    return null;
  }
};

export const notifyRole = async (
  role: string,
  title: string,
  message: string,
  type: NotificationType,
  relatedDocumentId?: string
) => {
  emitToRole(role, 'notification:new', {
    title,
    message,
    type,
    relatedDocument: relatedDocumentId,
    createdAt: new Date()
  });
};

export const notifyDepartment = async (
  deptId: string,
  title: string,
  message: string,
  type: NotificationType,
  relatedDocumentId?: string
) => {
  emitToDepartment(deptId, 'notification:new', {
    title,
    message,
    type,
    relatedDocument: relatedDocumentId,
    createdAt: new Date()
  });
};
