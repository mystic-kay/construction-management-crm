'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectsApi, ProjectDetail } from '@/lib/api/projects';
import { tasksApi, Task } from '@/lib/api/tasks';
import { budgetApi, BudgetItem } from '@/lib/api/budget';
import { documentsApi, Document } from '@/lib/api/documents';
import { teamApi, ProjectTeamMember } from '@/lib/api/team';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CreateTaskModal } from '@/components/modals/create-task-modal';
import { CreateBudgetItemModal } from '@/components/modals/create-budget-item-modal';
import { UploadDocumentModal } from '@/components/modals/upload-document-modal';
import { AddTeamMemberModal } from '@/components/modals/add-team-member-modal';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
  TrendingUp,
  Plus,
  AlertCircle,
  FileText,
  Circle,
  Download,
  File,
} from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [teamMembers, setTeamMembers] = useState<ProjectTeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [teamLoading, setTeamLoading] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [budgetId, setBudgetId] = useState<number | null>(null);

  useEffect(() => {
    loadProject();
    loadTasks();
    loadBudget();
    loadDocuments();
    loadTeamMembers();
  }, [params.id]);

  const loadProject = async () => {
    try {
      setIsLoading(true);
      const data = await projectsApi.get(Number(params.id));
      setProject(data);
    } catch (error) {
      console.error('Failed to load project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      setTasksLoading(true);
      const data = await tasksApi.list({ project: Number(params.id) });
      setTasks(data.results);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setTasksLoading(false);
    }
  };

  const loadBudget = async () => {
    try {
      setBudgetLoading(true);
      // Get budget for project
      const budget = await budgetApi.get(Number(params.id));
      if (budget) {
        setBudgetId(budget.id);
        // Load budget items
        const items = await budgetApi.listItems(budget.id);
        setBudgetItems(items.results || []);
      }
    } catch (error) {
      console.error('Failed to load budget:', error);
    } finally {
      setBudgetLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      setDocumentsLoading(true);
      const data = await documentsApi.list(Number(params.id));
      setDocuments(data.results || []);
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      setDocumentsLoading(false);
    }
  };

  const loadTeamMembers = async () => {
    try {
      setTeamLoading(true);
      const data = await teamApi.list(Number(params.id));
      setTeamMembers(data.results || []);
    } catch (error) {
      console.error('Failed to load team members:', error);
    } finally {
      setTeamLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      planning: 'bg-yellow-500',
      bidding: 'bg-purple-500',
      awarded: 'bg-green-500',
      in_progress: 'bg-blue-500',
      on_hold: 'bg-orange-500',
      completed: 'bg-green-600',
      cancelled: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // Calculate budget totals
  const calculateBudgetTotals = () => {
    const totalBudgeted = budgetItems.reduce(
      (sum, item) => sum + parseFloat(item.estimated_cost || '0'),
      0
    );
    const totalActual = budgetItems.reduce(
      (sum, item) => sum + parseFloat(item.actual_cost || '0'),
      0
    );
    const totalVariance = totalBudgeted - totalActual;
    const percentSpent = totalBudgeted > 0 ? (totalActual / totalBudgeted) * 100 : 0;

    return { totalBudgeted, totalActual, totalVariance, percentSpent };
  };

  const budgetTotals = calculateBudgetTotals();

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project not found</h2>
        <Button onClick={() => router.push('/projects')} className="mt-4">
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push('/projects')}
          className="h-10 w-10"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              {project.name}
            </h1>
            <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(project.status)}`}>
              {formatStatus(project.status)}
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {project.project_number}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="outline" className="text-red-600 hover:text-red-700">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Progress</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {project.completion_percentage}%
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl">
              <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${project.completion_percentage}%` }}
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Budget</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                ${project.total_budget ? parseFloat(project.total_budget).toLocaleString() : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl">
              <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Tasks</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                {project.task_count || 0}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-xl">
              <CheckCircle2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Team</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                {project.team_members?.length || 0}
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-xl">
              <Users className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Project Details */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Project Details
              </h3>
              <div className="space-y-4">
                {project.description && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {project.description}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 capitalize">
                    {project.project_type}
                  </p>
                </div>

                {project.address && (
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Location
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {project.address}<br />
                      {project.city}, {project.state} {project.zip_code}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Timeline */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Timeline
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                    <Calendar className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Start Date</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {project.start_date}
                    </p>
                  </div>
                </div>

                {project.estimated_end_date && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                      <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Estimated End</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {project.estimated_end_date}
                      </p>
                    </div>
                  </div>
                )}

                {project.actual_end_date && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                      <CheckCircle2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Actual End</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {project.actual_end_date}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Notes */}
          {project.notes && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Notes
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                {project.notes}
              </p>
            </Card>
          )}
        </TabsContent>

        {/* Tasks Tab */}
        <TabsContent value="tasks" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Project Tasks ({tasks.length})
            </h3>
            <Button
              onClick={() => setIsTaskModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>

          {tasksLoading ? (
            <Card className="p-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Loading tasks...</p>
            </Card>
          ) : tasks.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                <CheckCircle2 className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                No tasks yet
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Create your first task to get started
              </p>
              <Button
                onClick={() => setIsTaskModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tasks.map((task) => (
                <Card key={task.id} className="p-4 hover:shadow-lg hover:border-blue-500 transition-all">
                  <div className="flex items-start gap-3">
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    ) : task.status === 'in_progress' ? (
                      <Circle className="h-5 w-5 text-blue-600 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-gray-400 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-slate-900 dark:text-white line-clamp-2">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-2 mt-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${
                            task.priority === 'urgent' || task.priority === 'high'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                              : task.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                              : 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
                          }`}
                        >
                          {task.priority === 'urgent' || task.priority === 'high' ? (
                            <AlertCircle className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {task.priority}
                        </span>

                        <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>

                      {task.due_date && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                          <Calendar className="h-3 w-3" />
                          Due: {task.due_date}
                        </div>
                      )}

                      {task.assigned_to_name && (
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          Assigned: {task.assigned_to_name}
                        </div>
                      )}

                      {task.completion_percentage > 0 && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-slate-600 dark:text-slate-400">Progress</span>
                            <span className="font-medium">{task.completion_percentage}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                              style={{ width: `${task.completion_percentage}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Budget Tab */}
        <TabsContent value="budget" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Budgeted</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    ${budgetTotals.totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl">
                  <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Actual Spent</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    ${budgetTotals.totalActual.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {budgetTotals.percentSpent.toFixed(1)}% of budget
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Variance</p>
                  <p className={`text-3xl font-bold mt-2 ${budgetTotals.totalVariance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    ${Math.abs(budgetTotals.totalVariance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className={`text-xs mt-1 ${budgetTotals.totalVariance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {budgetTotals.totalVariance >= 0 ? 'Under budget' : 'Over budget'}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${budgetTotals.totalVariance >= 0 ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}>
                  <DollarSign className={`h-6 w-6 ${budgetTotals.totalVariance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Budget Items ({budgetItems.length})
              </h3>
              <Button
                onClick={() => setIsBudgetModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600"
                disabled={!budgetId}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>

            {budgetLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              </div>
            ) : budgetItems.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                  <DollarSign className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  No budget items yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  Add budget items to track project expenses and costs
                </p>
                <Button
                  onClick={() => setIsBudgetModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                  disabled={!budgetId}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Budget Item
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Cost Code
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Description
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Qty
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Unit Cost
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Estimated
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Actual
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Variance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgetItems.map((item) => {
                      const estimated = parseFloat(item.estimated_cost || '0');
                      const actual = parseFloat(item.actual_cost || '0');
                      const variance = estimated - actual;
                      const percentComplete = estimated > 0 ? (actual / estimated) * 100 : 0;

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">
                            {item.cost_code_name || '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-sm font-medium text-slate-900 dark:text-white">
                                {item.description}
                              </p>
                              {item.notes && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right text-sm text-slate-600 dark:text-slate-400">
                            {parseFloat(item.quantity).toLocaleString()} {item.unit}
                          </td>
                          <td className="py-3 px-4 text-right text-sm text-slate-600 dark:text-slate-400">
                            ${parseFloat(item.unit_cost).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium text-slate-900 dark:text-white">
                            ${estimated.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium text-slate-900 dark:text-white">
                            ${actual.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className={`py-3 px-4 text-right text-sm font-medium ${variance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {variance >= 0 ? '+' : '-'}${Math.abs(variance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-300 dark:border-slate-600 font-semibold">
                      <td colSpan={4} className="py-4 px-4 text-sm text-slate-900 dark:text-white">
                        TOTAL
                      </td>
                      <td className="py-4 px-4 text-right text-sm text-slate-900 dark:text-white">
                        ${budgetTotals.totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 text-right text-sm text-slate-900 dark:text-white">
                        ${budgetTotals.totalActual.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className={`py-4 px-4 text-right text-sm ${budgetTotals.totalVariance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {budgetTotals.totalVariance >= 0 ? '+' : '-'}${Math.abs(budgetTotals.totalVariance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Project Documents ({documents.length})
              </h3>
              <Button
                onClick={() => setIsDocumentModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </div>

            {documentsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  No documents yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  Upload documents, plans, and files related to this project
                </p>
                <Button
                  onClick={() => setIsDocumentModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Upload First Document
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {documents.map((doc) => (
                  <Card
                    key={doc.id}
                    className="p-4 hover:shadow-lg hover:border-blue-500 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                        <File className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-slate-900 dark:text-white truncate">
                          {doc.title}
                        </h4>
                        {doc.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                            {doc.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className="text-xs capitalize bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
                            {doc.document_type.replace('_', ' ')}
                          </Badge>
                          {doc.file_type && (
                            <>
                              <span className="text-xs text-slate-500">
                                {doc.file_type.toUpperCase()}
                              </span>
                              <span className="text-xs text-slate-500">•</span>
                            </>
                          )}
                          <span className="text-xs text-slate-500">
                            {doc.file_size ? (doc.file_size / 1024).toFixed(1) : '0'} KB
                          </span>
                        </div>
                        {doc.uploaded_by_name && (
                          <p className="text-xs text-slate-500 mt-1">
                            By {doc.uploaded_by_name}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => window.open(doc.file_url || doc.file, '_blank')}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Team Members ({teamMembers.length})
              </h3>
              <Button
                onClick={() => setIsTeamModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </div>

            {teamLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              </div>
            ) : teamMembers.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                  <Users className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  No team members yet
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  Add team members to collaborate on this project
                </p>
                <Button
                  onClick={() => setIsTeamModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Member
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {teamMembers.map((member) => (
                  <Card
                    key={member.id}
                    className="p-4 hover:shadow-lg hover:border-blue-500 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                        <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-slate-900 dark:text-white">
                          {member.user_name || 'User'}
                        </h4>
                        {member.user_email && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                            {member.user_email}
                          </p>
                        )}
                        <div className="mt-2">
                          <Badge className="text-xs capitalize bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                            {member.role}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                          {member.can_edit && (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3 text-green-600" />
                              Can edit
                            </span>
                          )}
                          {member.can_delete && (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3 text-green-600" />
                              Can delete
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {/* Task Creation Modal */}
      {project && (
        <CreateTaskModal
          open={isTaskModalOpen}
          onOpenChange={setIsTaskModalOpen}
          projectId={project.id}
          onSuccess={loadTasks}
        />
      )}

      {/* Budget Item Modal */}
      {budgetId && (
        <CreateBudgetItemModal
          open={isBudgetModalOpen}
          onOpenChange={setIsBudgetModalOpen}
          budgetId={budgetId}
          onSuccess={loadBudget}
        />
      )}

      {/* Upload Document Modal */}
      {project && (
        <UploadDocumentModal
          open={isDocumentModalOpen}
          onOpenChange={setIsDocumentModalOpen}
          projectId={project.id}
          onSuccess={loadDocuments}
        />
      )}

      {/* Add Team Member Modal */}
      {project && (
        <AddTeamMemberModal
          open={isTeamModalOpen}
          onOpenChange={setIsTeamModalOpen}
          projectId={project.id}
          onSuccess={loadTeamMembers}
        />
      )}
    </div>
  );
}
