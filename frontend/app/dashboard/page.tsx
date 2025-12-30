'use client';

import { Card } from '@/components/ui/card';
import {
  FolderKanban,
  CheckSquare,
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function DashboardPage() {
  const stats = [
    {
      title: 'Active Projects',
      value: '12',
      change: '+2 this month',
      trend: 'up',
      icon: FolderKanban,
      color: 'blue',
    },
    {
      title: 'Tasks Pending',
      value: '48',
      change: '12 due today',
      trend: 'neutral',
      icon: CheckSquare,
      color: 'purple',
    },
    {
      title: 'Total Budget',
      value: '$2.4M',
      change: '+12% vs last month',
      trend: 'up',
      icon: DollarSign,
      color: 'green',
    },
    {
      title: 'Team Members',
      value: '24',
      change: '3 new this week',
      trend: 'up',
      icon: Users,
      color: 'orange',
    },
  ];

  const recentProjects = [
    {
      name: 'Downtown Office Building',
      status: 'In Progress',
      progress: 65,
      dueDate: '2026-06-30',
      budget: '$5.0M',
      statusColor: 'blue',
    },
    {
      name: 'Riverside Apartments',
      status: 'Planning',
      progress: 20,
      dueDate: '2026-12-15',
      budget: '$3.2M',
      statusColor: 'yellow',
    },
    {
      name: 'Tech Campus Expansion',
      status: 'In Progress',
      progress: 85,
      dueDate: '2025-08-20',
      budget: '$8.5M',
      statusColor: 'blue',
    },
  ];

  const upcomingTasks = [
    {
      title: 'Site Survey and Assessment',
      project: 'Downtown Office Building',
      priority: 'high',
      dueDate: '2025-01-20',
      assignee: 'John Doe',
    },
    {
      title: 'Foundation Inspection',
      project: 'Riverside Apartments',
      priority: 'medium',
      dueDate: '2025-01-22',
      assignee: 'Jane Smith',
    },
    {
      title: 'Budget Review Meeting',
      project: 'Tech Campus Expansion',
      priority: 'high',
      dueDate: '2025-01-18',
      assignee: 'Mike Johnson',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Welcome back! Here's what's happening with your projects.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className="p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                  {stat.value}
                </p>
                <p className={`text-sm mt-2 flex items-center gap-1 ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-slate-600'
                }`}>
                  {stat.trend === 'up' && <TrendingUp className="h-4 w-4" />}
                  {stat.change}
                </p>
              </div>
              <div className={`p-3 rounded-xl bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Recent Projects
            </h2>
            <button className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400">
              View all
            </button>
          </div>

          <div className="space-y-4">
            {recentProjects.map((project) => (
              <div
                key={project.name}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">
                      {project.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        project.statusColor === 'blue'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}>
                        {project.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Due {project.dueDate}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {project.budget}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">Progress</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Tasks */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Upcoming Tasks
            </h2>
            <button className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400">
              View all
            </button>
          </div>

          <div className="space-y-3">
            {upcomingTasks.map((task) => (
              <div
                key={task.title}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    task.priority === 'high'
                      ? 'bg-red-100 dark:bg-red-900/20'
                      : 'bg-yellow-100 dark:bg-yellow-900/20'
                  }`}>
                    {task.priority === 'high' ? (
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-900 dark:text-white">
                      {task.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {task.project}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-slate-500">
                        Due: {task.dueDate}
                      </span>
                      <span className="text-xs text-slate-500">
                        {task.assignee}
                      </span>
                    </div>
                  </div>

                  <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                    task.priority === 'high'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                      : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
