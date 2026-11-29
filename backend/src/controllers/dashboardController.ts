import { Response, NextFunction } from 'express';
import { GovDocument } from '../models/Document';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { Translation } from '../models/Translation';
import { Approval } from '../models/Approval';
import { AuditLog } from '../models/AuditLog';
import { AuthenticatedRequest } from '../types';

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const filter: any = {};
    if (req.user?.role === 'DEPT_ADMIN' && req.user.department) {
      filter.department = req.user.department;
    }

    const [
      totalDocs,
      draftDocs,
      underReviewDocs,
      approvedDocs,
      publishedDocs,
      rejectedDocs,
      totalUsers,
      totalDepartments,
      pendingApprovals,
      totalTranslations,
      verifiedTranslations
    ] = await Promise.all([
      GovDocument.countDocuments(filter),
      GovDocument.countDocuments({ ...filter, status: 'DRAFT' }),
      GovDocument.countDocuments({ ...filter, status: 'UNDER_REVIEW' }),
      GovDocument.countDocuments({ ...filter, status: 'APPROVED' }),
      GovDocument.countDocuments({ ...filter, status: 'PUBLISHED' }),
      GovDocument.countDocuments({ ...filter, status: 'REJECTED' }),
      User.countDocuments({ isActive: true }),
      Department.countDocuments({ isActive: true }),
      Approval.countDocuments({ status: 'PENDING' }),
      Translation.countDocuments(),
      Translation.countDocuments({ verificationStatus: 'VERIFIED' })
    ]);

    // Aggregate category distribution
    const categoryDistribution = await GovDocument.aggregate([
      { $match: filter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Aggregate language distribution
    const languageDistribution = await GovDocument.aggregate([
      { $match: filter },
      { $group: { _id: '$language', count: { $sum: 1 } } }
    ]);

    // Department breakdown
    const departmentBreakdown = await GovDocument.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      { $project: { departmentName: '$dept.name', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalDocuments: totalDocs,
          draftDocuments: draftDocs,
          underReviewDocuments: underReviewDocs,
          approvedDocuments: approvedDocs,
          publishedDocuments: publishedDocs,
          rejectedDocuments: rejectedDocs,
          totalUsers,
          totalDepartments,
          pendingApprovals,
          totalTranslations,
          verifiedTranslations
        },
        categoryDistribution: categoryDistribution.map(c => ({ category: c._id, count: c.count })),
        languageDistribution: languageDistribution.map(l => ({ language: l._id, count: l.count })),
        departmentBreakdown: departmentBreakdown.map(d => ({
          name: d.departmentName || 'General',
          count: d.count
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardActivity = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const logs = await AuditLog.find()
      .populate('user', 'name email role')
      .sort({ timestamp: -1 })
      .limit(20);

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};
