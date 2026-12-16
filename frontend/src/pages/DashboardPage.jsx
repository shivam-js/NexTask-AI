import { useCallback, useEffect, useState } from 'react';
import { aiApi, taskApi } from '../api/client';
import { Navbar } from '../components/layout/Navbar';
import { StatsOverview } from '../components/dashboard/StatsOverview';
import { ProgressCharts } from '../components/dashboard/ProgressCharts';
import { AICoachPanel } from '../components/dashboard/AICoachPanel';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  overdue: undefined,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState('');

  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasksAndStats = useCallback(async () => {
    setLoadingTasks(true);
    setTaskError('');
    try {
      const params = {
        ...filters,
        search: filters.search || undefined,
      };
      const [tasksRes, statsRes] = await Promise.all([
        taskApi.list(params),
        taskApi.stats(),
      ]);
      setTasks(tasksRes.data.tasks);
      setStats(statsRes.data);
    } catch (err) {
      setTaskError(err.message);
    } finally {
      setLoadingTasks(false);
    }
  }, [filters]);

  const fetchAISuggestions = useCallback(async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await aiApi.suggestions();
      setAiData(res.data);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasksAndStats();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchTasksAndStats]);

  useEffect(() => {
    fetchAISuggestions();
  }, [fetchAISuggestions]);

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await taskApi.update(editingTask._id, payload);
    } else {
      await taskApi.create(payload);
    }
    await fetchTasksAndStats();
    fetchAISuggestions();
  };

  const handleDeleteTask = async (id) => {
    try {
      await taskApi.remove(id);
      await fetchTasksAndStats();
      fetchAISuggestions();
    } catch (err) {
      setTaskError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await taskApi.update(id, { status });
      await fetchTasksAndStats();
      fetchAISuggestions();
    } catch (err) {
      setTaskError(err.message);
    }
  };

  const handleToggleSubtask = async (task, subtaskIndex) => {
    const updatedSubtasks = task.subtasks.map((s, idx) =>
      idx === subtaskIndex ? { title: s.title, completed: !s.completed } : { title: s.title, completed: s.completed }
    );
    try {
      await taskApi.update(task._id, { subtasks: updatedSubtasks });
      await fetchTasksAndStats();
    } catch (err) {
      setTaskError(err.message);
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Ambient Aesthetic Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-dot-grid">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-600/15" />
        <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-600/12" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-sky-200/30 blur-3xl dark:bg-sky-500/10" />
      </div>

      <Navbar onNewTask={openCreateModal} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* KPI Stats */}
        <StatsOverview stats={stats} />

        {/* Progress & Priority Analytics */}
        <ProgressCharts stats={stats} />

        {/* AI Productivity Coach */}
        <AICoachPanel
          data={aiData}
          loading={aiLoading}
          error={aiError}
          onRefresh={fetchAISuggestions}
        />

        {/* Search, Filter & Sort */}
        <TaskFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        {/* Error banner */}
        {taskError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {taskError}
          </div>
        )}

        {/* Task Grid */}
        {loadingTasks ? (
          <LoadingSpinner label="Loading your tasks..." />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No tasks match your current view"
            description="Create a new task with AI-powered description generation and step-by-step breakdown, or adjust your active filters."
            onAction={openCreateModal}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                onToggleSubtask={handleToggleSubtask}
              />
            ))}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        task={editingTask}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
}
