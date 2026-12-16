import { Task } from '../models/Task.js';
import {
  breakdownTaskIntoSteps,
  generateTaskDescription,
  getProductivitySuggestions,
} from '../services/aiService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * POST /api/ai/generate-description
 * Generates a structured task description and smart category/priority suggestions.
 */
export const handleGenerateDescription = asyncHandler(async (req, res) => {
  const result = await generateTaskDescription(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * POST /api/ai/breakdown
 * Breaks a larger task into actionable subtask checklist steps.
 */
export const handleBreakdownTask = asyncHandler(async (req, res) => {
  const result = await breakdownTaskIntoSteps(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * GET /api/ai/suggestions
 * Returns AI-powered productivity coaching suggestions based on the user's tasks.
 */
export const handleGetSuggestions = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id })
    .sort({ dueDate: 1, createdAt: -1 })
    .limit(30)
    .lean();

  const result = await getProductivitySuggestions(tasks);
  res.status(200).json({
    success: true,
    data: result,
  });
});
