import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../models/Task.js';

let geminiClient = null;

function getGeminiClient() {
  if (!env.geminiApiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return geminiClient;
}

/**
 * Safely parses JSON from an LLM response, stripping markdown fences if present.
 */
function parseJsonResponse(text) {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Calls Groq's OpenAI-compatible Chat Completions API and returns parsed JSON.
 * Used as a secondary fallback when Gemini is unconfigured or rate-limited.
 */
async function callGroqJson(prompt) {
  if (!env.groqApiKey) return null;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.groqApiKey}`,
    },
    body: JSON.stringify({
      model: env.groqModel,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are NexTask-AI. Always respond with valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Groq HTTP ${response.status}: ${errText.slice(0, 120)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content || '{}';
  return parseJsonResponse(content);
}

/**
 * Runs an ordered multi-provider AI failover chain:
 * 1. Google Gemini (primary)
 * 2. Groq Llama (secondary fallback)
 * 3. Deterministic Mock AI (offline safety net)
 */
async function executeWithFailover(prompt, validateAndMap, mockFallback) {
  // 1. Primary: Gemini
  const client = getGeminiClient();
  if (client) {
    try {
      const response = await client.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
      });
      const parsed = parseJsonResponse(response.text || '{}');
      const mapped = validateAndMap(parsed, 'gemini');
      if (mapped) return mapped;
    } catch (err) {
      console.warn('[AI] Gemini failed, trying Groq fallback:', err.message);
    }
  }

  // 2. Secondary: Groq
  if (env.groqApiKey) {
    try {
      const parsed = await callGroqJson(prompt);
      const mapped = validateAndMap(parsed, 'groq');
      if (mapped) return mapped;
    } catch (err) {
      console.warn('[AI] Groq failed, falling back to Smart Mock AI:', err.message);
    }
  }

  // 3. Final safety net: Smart Mock AI
  return mockFallback();
}

/**
 * Context-aware deterministic fallback AI service when external keys are omitted
 * or rate-limited.
 */
const mockAI = {
  generateDescription({ title, category = 'Work', priority = 'medium' }) {
    const lower = title.toLowerCase();
    let suggestedCategory = category;
    if (/code|api|bug|deploy|test|react|node|database|refactor|feature/.test(lower)) {
      suggestedCategory = 'Engineering';
    } else if (/study|learn|read|course|exam|practice|notes/.test(lower)) {
      suggestedCategory = 'Study';
    } else if (/workout|gym|run|doctor|sleep|health|meditat/.test(lower)) {
      suggestedCategory = 'Health';
    } else if (/budget|invoice|tax|pay|bill|expense|salary/.test(lower)) {
      suggestedCategory = 'Finance';
    }

    let suggestedPriority = priority;
    if (/urgent|asap|deadline|critical|hotfix|immediately|submit/.test(lower)) {
      suggestedPriority = 'urgent';
    } else if (/important|review|release|interview|presentation/.test(lower)) {
      suggestedPriority = 'high';
    }

    const description = [
      `Objective: Complete "${title}" with clear deliverables and measurable quality checks.`,
      `Scope (${suggestedCategory}): Gather required resources, execute the core work in focused time-blocks, and verify all acceptance criteria before marking complete.`,
      `Definition of Done: All action items verified, edge cases reviewed, and final outcome documented.`,
    ].join('\n\n');

    return {
      description,
      suggestedCategory,
      suggestedPriority,
      estimatedMinutes: suggestedPriority === 'urgent' ? 90 : 60,
      provider: 'mock',
    };
  },

  breakdownTask({ title, description = '', category = 'Work' }) {
    const lower = `${title} ${description}`.toLowerCase();
    let steps;

    if (/api|backend|endpoint|server|database|auth/.test(lower)) {
      steps = [
        `Define data schema, request/response contracts, and validation rules for "${title}"`,
        'Implement core service logic and database queries with error handling',
        'Wire up Express routes, middleware, and authentication guards',
        'Write integration tests covering happy paths and edge cases',
        'Verify API behavior, update documentation, and review code quality',
      ];
    } else if (/ui|frontend|react|dashboard|page|component|design/.test(lower)) {
      steps = [
        `Sketch component hierarchy and responsive layout for "${title}"`,
        'Build reusable UI components with Tailwind CSS and accessible markup',
        'Connect state management and API integration with loading/error states',
        'Test responsiveness across mobile, tablet, and desktop viewports',
        'Polish interactions, empty states, and visual hierarchy',
      ];
    } else if (/study|learn|prepare|interview|exam|research/.test(lower)) {
      steps = [
        `Outline key concepts and learning objectives for "${title}"`,
        'Review core documentation and take structured summary notes',
        'Complete hands-on practice exercises or mock problems',
        'Identify weak areas and revisit challenging topics',
        'Do a final timed self-assessment to confirm readiness',
      ];
    } else {
      steps = [
        `Clarify requirements and success criteria for "${title}"`,
        `Gather necessary materials, links, and context (${category})`,
        'Execute the primary deliverable in a focused 45-minute work block',
        'Review output against requirements and resolve any gaps',
        'Finalize, share/submit, and mark the task complete',
      ];
    }

    return {
      steps: steps.map((step) => ({ title: step, completed: false })),
      provider: 'mock',
    };
  },

  generateCoachSuggestions(tasks = []) {
    const now = new Date();
    const active = tasks.filter((t) => t.status !== 'completed');
    const overdue = active.filter((t) => t.dueDate && new Date(t.dueDate) < now);
    const urgentOrHigh = active.filter((t) => t.priority === 'urgent' || t.priority === 'high');
    const inProgress = active.filter((t) => t.status === 'in_progress');
    const completedCount = tasks.filter((t) => t.status === 'completed').length;

    const suggestions = [];

    if (overdue.length > 0) {
      suggestions.push({
        type: 'warning',
        title: `Triage ${overdue.length} overdue task${overdue.length > 1 ? 's' : ''} first`,
        detail: `Start with "${overdue[0].title}" — either complete it in a 25-minute sprint or reschedule its deadline realistically.`,
        taskId: overdue[0]._id,
      });
    }

    if (urgentOrHigh.length > 0) {
      const top = urgentOrHigh[0];
      suggestions.push({
        type: 'priority',
        title: `High-impact focus: "${top.title}"`,
        detail: `Marked as ${top.priority.toUpperCase()} priority in ${top.category}. Break it into subtasks if it feels blocked.`,
        taskId: top._id,
      });
    }

    if (inProgress.length > 3) {
      suggestions.push({
        type: 'efficiency',
        title: `Limit work-in-progress (${inProgress.length} active)`,
        detail: 'You have several tasks in progress simultaneously. Finish 1–2 before starting new ones to boost completion velocity.',
      });
    } else if (active.length > 0 && inProgress.length === 0) {
      suggestions.push({
        type: 'momentum',
        title: 'Kickstart momentum with a quick win',
        detail: `Move "${active[0].title}" to In Progress and commit to a 20-minute focus session.`,
        taskId: active[0]._id,
      });
    }

    if (tasks.length === 0) {
      suggestions.push({
        type: 'onboarding',
        title: 'Create your first intelligent task',
        detail: 'Add a task and click "AI Generate Description" or "AI Break Down" to turn big goals into actionable checklists.',
      });
    } else if (suggestions.length < 3) {
      const rate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
      suggestions.push({
        type: 'insight',
        title: `Current completion rate: ${rate}%`,
        detail:
          rate >= 70
            ? 'Great execution rhythm! Keep high-priority deadlines buffered by 24 hours.'
            : 'Use AI task breakdown on complex items so each step takes under 30 minutes.',
      });
    }

    const summary =
      active.length === 0
        ? 'All caught up! Your board is clear — plan tomorrow’s top 3 priorities.'
        : `You have ${active.length} active task${active.length > 1 ? 's' : ''}${
            overdue.length ? ` (${overdue.length} overdue)` : ''
          } and ${urgentOrHigh.length} high/urgent item${urgentOrHigh.length === 1 ? '' : 's'}.`;

    return {
      summary,
      suggestions: suggestions.slice(0, 4),
      provider: 'mock',
    };
  },
};

/**
 * Generates a structured task description and metadata suggestions.
 */
export async function generateTaskDescription({ title, category, priority }) {
  const prompt = [
    'You are NexTask-AI, an expert productivity assistant.',
    `Task title: "${title}"`,
    category ? `Current category: ${category}` : '',
    priority ? `Current priority: ${priority}` : '',
    `Allowed categories: ${TASK_CATEGORIES.join(', ')}`,
    `Allowed priorities: ${TASK_PRIORITIES.join(', ')}`,
    'Return ONLY valid JSON with keys:',
    '- description (string, 2-3 concise sentences explaining objective, scope, and definition of done)',
    '- suggestedCategory (one of allowed categories)',
    '- suggestedPriority (one of allowed priorities)',
    '- estimatedMinutes (number between 15 and 480)',
  ]
    .filter(Boolean)
    .join('\n');

  return executeWithFailover(
    prompt,
    (parsed, provider) => {
      const desc = String(parsed?.description || '').trim();
      if (!desc) return null;
      return {
        description: desc,
        suggestedCategory: TASK_CATEGORIES.includes(parsed.suggestedCategory)
          ? parsed.suggestedCategory
          : category || 'Work',
        suggestedPriority: TASK_PRIORITIES.includes(parsed.suggestedPriority)
          ? parsed.suggestedPriority
          : priority || 'medium',
        estimatedMinutes: Number(parsed.estimatedMinutes) || 45,
        provider,
      };
    },
    () => mockAI.generateDescription({ title, category, priority })
  );
}

/**
 * Breaks a task down into 4-6 concrete actionable subtasks.
 */
export async function breakdownTaskIntoSteps({ title, description, category }) {
  const prompt = [
    'You are NexTask-AI, an expert productivity assistant.',
    'Break down this task into 4 to 6 concrete, ordered, actionable subtasks.',
    `Title: "${title}"`,
    description ? `Description: "${description}"` : '',
    category ? `Category: ${category}` : '',
    'Return ONLY valid JSON with key "steps": an array of short actionable strings (each under 140 chars).',
  ]
    .filter(Boolean)
    .join('\n');

  return executeWithFailover(
    prompt,
    (parsed, provider) => {
      const rawSteps = Array.isArray(parsed?.steps) ? parsed.steps : [];
      const cleanSteps = rawSteps
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 6);
      if (cleanSteps.length === 0) return null;
      return {
        steps: cleanSteps.map((step) => ({ title: step, completed: false })),
        provider,
      };
    },
    () => mockAI.breakdownTask({ title, description, category })
  );
}

/**
 * Analyzes the user's current tasks and produces prioritized productivity suggestions.
 */
export async function getProductivitySuggestions(tasks) {
  if (tasks.length === 0) {
    return mockAI.generateCoachSuggestions(tasks);
  }

  const compactTasks = tasks.slice(0, 25).map((t) => ({
    id: String(t._id),
    title: t.title,
    priority: t.priority,
    status: t.status,
    category: t.category,
    dueDate: t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : null,
  }));

  const prompt = [
    'You are NexTask-AI, an executive productivity coach.',
    `Today is ${new Date().toISOString().slice(0, 10)}.`,
    `Analyze these user tasks: ${JSON.stringify(compactTasks)}`,
    'Return ONLY valid JSON with:',
    '- summary (string, 1 concise sentence summarizing workload)',
    '- suggestions (array of 3-4 objects with keys: type ("warning"|"priority"|"efficiency"|"momentum"|"insight"), title (short), detail (1-2 actionable sentences), optional taskId)',
  ].join('\n');

  return executeWithFailover(
    prompt,
    (parsed, provider) => {
      if (!Array.isArray(parsed?.suggestions) || parsed.suggestions.length === 0) {
        return null;
      }
      return {
        summary:
          String(parsed.summary || '').trim() ||
          mockAI.generateCoachSuggestions(tasks).summary,
        suggestions: parsed.suggestions.slice(0, 4),
        provider,
      };
    },
    () => mockAI.generateCoachSuggestions(tasks)
  );
}
