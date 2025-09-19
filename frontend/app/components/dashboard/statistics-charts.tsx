import type {
    ProjectStatusData,
    StatCardProps,
    TaskPriorityData,
    TaskTrendsData,
    WorkspaceProductivityData,
} from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../ui/card";
import {
    ChartLine,
    PieChart as PieIcon,
    TrendingUp,
    Activity,
} from "lucide-react";
import { ChartContainer, ChartTooltip } from "../ui/chart";
import {
    CartesianGrid,
    Line,
    LineChart,
    XAxis,
    YAxis,
    Pie,
    PieChart,
    Cell,
    BarChart,
    Bar,
} from "recharts";

const StatisticsCharts = ({
    stats,
    taskPriorityData,
    taskTrendsData,
    projectStatusData,
    workspaceProductivityData,
}: {
    stats: StatCardProps;
    taskTrendsData: TaskTrendsData[];
    projectStatusData: ProjectStatusData[];
    taskPriorityData: TaskPriorityData[];
    workspaceProductivityData: WorkspaceProductivityData[];
}) => {
    return (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {/* Task Trends (Line Chart) */}
            <Card className="lg:col-span-2 shadow-md rounded-2xl">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                        <CardTitle className="text-lg font-semibold">Task Trends</CardTitle>
                        <CardDescription>Daily task progress overview</CardDescription>
                    </div>
                    <ChartLine className="size-5 text-muted-foreground" />
                </CardHeader>
                <CardContent className="w-full overflow-x-auto">
                    <ChartContainer
                        className="h-[300px]"
                        config={{
                            completed: { color: "#10b981" },
                            inProgress: { color: "#3b82f6" },
                            todo: { color: "#f59e0b" },
                        }}
                    >
                        <LineChart data={taskTrendsData}>
                            <XAxis
                                dataKey="name"
                                stroke="#888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <ChartTooltip />
                            <Line
                                type="monotone"
                                dataKey="completed"
                                stroke="#10b981"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="inProgress"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="todo"
                                stroke="#f59e0b"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                        </LineChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            {/* Project Status (Pie Chart) */}
            <Card className="shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <PieIcon className="size-4" /> Project Status
                    </CardTitle>
                    <CardDescription>Current project distribution</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        className="h-[250px] flex justify-center"
                        config={{
                            project: { color: "#3b82f6" }, // dummy config for Pie
                        }}
                    >
                        <PieChart>
                            <Pie
                                data={projectStatusData}
                                dataKey="value"
                                nameKey="name"
                                outerRadius={100}
                                label
                            >
                                {projectStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <ChartTooltip />
                        </PieChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            {/* Task Priorities (Bar Chart) */}
            <Card className="shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <TrendingUp className="size-4" /> Task Priorities
                    </CardTitle>
                    <CardDescription>Priority distribution of tasks</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        className="h-[250px]"
                        config={{
                            high: { color: "#ef4444" },
                            medium: { color: "#f59e0b" },
                            low: { color: "#10b981" },
                        }}
                    >
                        <BarChart data={taskPriorityData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" stroke="#888" fontSize={12} />
                            <YAxis stroke="#888" fontSize={12} />
                            <ChartTooltip />
                            <Bar dataKey="value">
                                {taskPriorityData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            {/* Workspace Productivity (Bar Chart with ratio) */}
            <Card className="lg:col-span-2 shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <Activity className="size-4" /> Productivity
                    </CardTitle>
                    <CardDescription>
                        Completed vs Total tasks per project
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        className="h-[300px]"
                        config={{
                            completed: { color: "#10b981" },
                            total: { color: "#3b82f6" },
                        }}
                    >
                        <BarChart data={workspaceProductivityData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" stroke="#888" fontSize={12} />
                            <YAxis stroke="#888" fontSize={12} />
                            <ChartTooltip />
                            <Bar dataKey="completed" fill="#10b981" />
                            <Bar dataKey="total" fill="#3b82f6" />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>
    );
};

export default StatisticsCharts;
