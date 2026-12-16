import { Task } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const PRIORITY_WEIGHT = { urgent: 4, high: 3, medium: 2, low: 1 };

/**
 * GET /api/tasks
 * Lists tasks for the authenticated user with search, filters, sorting, and pagination.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, category, overdue, sortBy, sortOrder, page, limit } = req.query;

  const filter = { user: req.user._id };

  if (status && status !== 'all') filter.status = status;
  if (priority && priority !== 'all') filter.priority = priority;
  if (category && category !== 'all') filter.category = category;

  if (overdue === 'true') {
    filter.status = { $ne: 'completed' };
    filter.dueDate = { $lt: new Date(), $ne: null };
  }

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }

  const direction = sortOrder === 'asc' ? 1 : -1;
  const skip = (page - 1) * limit;

  let tasks;
  const total = await Task.countDocuments(filter);

  if (sortBy === 'priority') {
    const allMatching = await Task.find(filter).lean();
    allMatching.sort((a, b) => {
      const diff = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
      if (diff !== 0) return diff * direction;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    tasks = allMatching.slice(skip, skip + limit);
  } else {
    const sortObj = { [sortBy]: direction, createdAt: -1 };
    tasks = await Task.find(filter).sort(sortObj).skip(skip).limit(limit).lean();
  }

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

/**
 * GET /api/tasks/stats
 * Returns aggregated task statistics and progress metrics for the authenticated user.
 */
export const getTaskStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const tasks = await Task.find({ user: userId }).lean();

  const total = tasks.length;
  const byStatus = { todo: 0, in_progress: 0, completed: 0 };
  const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
  const byCategory = {};
  let overdue = 0;
  let dueSoon = 0;
  let completedThisWeek = 0;
  let totalSubtasks = 0;
  let completedSubtasks = 0;

  const next48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  for (const task of tasks) {
    byStatus[task.status] = (byStatus[task.status] || 0) + 1;
    byPriority[task.priority] = (byPriority[task.priority] || 0) + 1;
    byCategory[task.category] = (byCategory[task.category] || 0) + 1;

    if (task.status !== 'completed' && task.dueDate) {
      const due = new Date(task.dueDate);
      if (due < now) overdue += 1;
      else if (due <= next48Hours) dueSoon += 1;
    }

    if (task.status === 'completed' && task.completedAt && new Date(task.completedAt) >= sevenDaysAgo) {
      completedThisWeek += 1;
    }

    if (Array.isArray(task.subtasks)) {
      totalSubtasks += task.subtasks.length;
      completedSubtasks += task.subtasks.filter((s) => s.completed).length;
    }
  }

  const completionRate = total > 0 ? Math.round((byStatus.completed / total) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      total,
      completionRate,
      overdue,
      dueSoon,
      completedThisWeek,
      subtasks: {
        total: totalSubtasks,
        completed: completedSubtasks,
      },
      byStatus,
      byPriority,
      byCategory,
    },
  });
});

/**
 * GET /api/tasks/:id
 * Fetches a single task owned by the authenticated user.
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  res.status(200).json({
    success: true,
    data: { task },
  });
});

/**
 * POST /api/tasks
 * Creates a new task for the authenticated user.
 */
export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task },
  });
});

/**
 * PATCH /api/tasks/:id
 * Updates a task owned by the authenticated user.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  Object.assign(task, req.body);
  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task },
  });
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task owned by the authenticated user.
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { id: task._id },
  });
});
