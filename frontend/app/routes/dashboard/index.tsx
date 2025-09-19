import StatisticsCharts from '@/components/dashboard/statistics-charts';
import StatsCard from '@/components/dashboard/stats-card';
import CustomLoader from '@/components/Loader';
import { useGetWorkspaceStatsQuery } from '@/hooks/use-workspace';
import type {
    Project,
    ProjectStatusData,
    StatCardProps,
    Task,
    TaskPriorityData,
    TaskTrendsData,
    WorkspaceProductivityData,
} from '@/types';
import React from 'react';
import { useSearchParams } from 'react-router';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Calendar, FolderKanban } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
    const [searchParams] = useSearchParams();
    const workspaceId = searchParams.get('workspaceId');

    const { data, isPending } = useGetWorkspaceStatsQuery(workspaceId!) as {
        data: {
            stats: StatCardProps;
            taskTrendData: TaskTrendsData[];
            projectStatusData: ProjectStatusData[];
            taskPriorityData: TaskPriorityData[];
            workspaceProductivityData: WorkspaceProductivityData[];
            upcomingTasks: Task[];
            recentProjects: Project[];
        };
        isPending: boolean;
        error: Error | null;
    };

    if (isPending) {
        return (
            <div className="flex items-center justify-center h-[80vh]">
                <CustomLoader />
            </div>
        );
    }

    return (
        <div className="space-y-8 2xl:space-y-12">
            <StatsCard data={data.stats} />

            <StatisticsCharts
                stats={data.stats}
                taskTrendsData={data.taskTrendData}
                projectStatusData={data.projectStatusData}
                taskPriorityData={data.taskPriorityData}
                workspaceProductivityData={data.workspaceProductivityData}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="shadow-md rounded-2xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                            <Calendar className="size-4 text-blue-500" /> Upcoming Tasks
                        </CardTitle>
                        <CardDescription>Stay on top of your next tasks</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.upcomingTasks.length === 0 ? (
                            <p className="text-muted-foreground text-sm">
                                No upcoming tasks 🎉
                            </p>
                        ) : (
                            <ul className="divide-y divide-muted">
                                {data.upcomingTasks.map((task) => (
                                    <li
                                        key={task._id}
                                        className={`py-3 flex flex-col ${task.isArchieved ? 'opacity-50' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">{task.title}</span>
                                            <span
                                                className={`text-xs px-2 py-1 rounded-full ${task.status === "Done"
                                                    ? "bg-green-100 text-green-700"
                                                    : task.status === "In Progress"
                                                        ? "bg-blue-100 text-blue-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                    }`}
                                            >
                                                {task.status}
                                            </span>

                                        </div>


                                        {task.dueDate && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Due: {format(new Date(task.dueDate), 'PPP')}
                                            </p>
                                        )}

                                        <p className="text-xs mt-1">
                                            Priority:{' '}
                                            <span
                                                className={`font-medium ${task.priority === 'High'
                                                    ? 'text-red-600'
                                                    : task.priority === 'Medium'
                                                        ? 'text-yellow-600'
                                                        : 'text-green-600'
                                                    }`}
                                            >
                                                {task.priority}
                                            </span>
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card className="shadow-md rounded-2xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                            <FolderKanban className="size-4 text-purple-500" /> Recent Projects
                        </CardTitle>
                        <CardDescription>Your latest project activities</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.recentProjects.length === 0 ? (
                            <p className="text-muted-foreground text-sm">
                                No recent projects yet 🚀
                            </p>
                        ) : (
                            <ul className="divide-y divide-muted">
                                {data.recentProjects.map((project) => (
                                    <li key={project._id} className="py-3">
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">{project.title}</span>
                                            <span
                                                className="w-3 h-3 rounded-full"
                                            />
                                        </div>
                                        {project.description && (
                                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                                {project.description}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
