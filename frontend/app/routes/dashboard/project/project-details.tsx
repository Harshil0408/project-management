import BackButton from "@/components/backbutton";
import CustomLoader from "@/components/Loader";
import CreateTaskDialog from "@/components/project/create-task-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProjectQuery } from "@/hooks/use-projects";
import { useUpdateTaskStatusMutation } from "@/hooks/use-task";
import { cn } from "@/lib/utils";
import { queryClient } from "@/provider/react-query-provider";
import type { Project, Task, TaskStatus } from "@/types";
import { getProjectProgress } from "@/utils/constants";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { AlertCircle, Calendar, Check, CheckCircleIcon, Clock } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

const ProjectDetails = () => {
    const { projectId, workspaceId } = useParams<{
        projectId: string;
        workspaceId: string;
    }>();
    const navigate = useNavigate();

    const [isCreateTask, setIsCreateTask] = useState<boolean>(false);
    const [taskFilter, setTaskFilter] = useState<TaskStatus | "All">("All");

    const { data, isLoading } = useProjectQuery(projectId!) as {
        data: {
            tasks: Task[];
            project: Project;
        };
        isLoading: boolean;
    };

    console.log(data)

    if (isLoading) {
        return <CustomLoader />;
    }

    const { project, tasks } = data;
    const projectProgress = getProjectProgress(tasks);

    const handleTaskClick = (taskId: string) => {
        navigate(`/workspaces/${workspaceId}/projects/${projectId}/task/${taskId}`);
    };

    const filteredTasks =
        taskFilter === "All"
            ? tasks
            : tasks.filter((task) => task.status === taskFilter);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <BackButton />
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl md:text-2xl font-bold">{project.title}</h1>
                    </div>
                    {project.description && (
                        <p className="text-sm text-gray-500">{project.description}</p>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex items-center gap-2 min-w-32">
                        <div className="text-sm text-muted-foreground">Progress:</div>
                        <div className="flex-1">
                            <Progress value={projectProgress} className="h-2" />
                        </div>
                        <span className="text-sm text-muted-foreground">
                            {projectProgress}%
                        </span>
                    </div>
                    <Button className="cursor-pointer hover:bg-blue-700" onClick={() => setIsCreateTask(true)}>Add Task</Button>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <Tabs
                    defaultValue="All"
                    value={taskFilter}
                    onValueChange={(val) => setTaskFilter(val as TaskStatus | "All")}
                    className="w-full"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <TabsList>
                            <TabsTrigger value="All">All Tasks</TabsTrigger>
                            <TabsTrigger value="To Do">To Do</TabsTrigger>
                            <TabsTrigger value="In Progress">In Progress</TabsTrigger>
                            <TabsTrigger value="Done">Done</TabsTrigger>
                        </TabsList>

                        <div className="flex items-center text-sm gap-2">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant="outline" className="bg-background">
                                {tasks.filter((t) => t.status === "To Do").length} To Do
                            </Badge>
                            <Badge variant="outline" className="bg-background">
                                {tasks.filter((t) => t.status === "In Progress").length} In
                                Progress
                            </Badge>
                            <Badge variant="outline" className="bg-background">
                                {tasks.filter((t) => t.status === "Done").length} Done
                            </Badge>
                        </div>
                    </div>

                    <TabsContent value={taskFilter} className="m-0">
                        {taskFilter === "All" ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <TaskColumn
                                    title="To Do"
                                    tasks={tasks.filter((t) => t.status === "To Do")}
                                    onTaskClick={handleTaskClick}
                                />
                                <TaskColumn
                                    title="In Progress"
                                    tasks={tasks.filter((t) => t.status === "In Progress")}
                                    onTaskClick={handleTaskClick}
                                />
                                <TaskColumn
                                    title="Done"
                                    tasks={tasks.filter((t) => t.status === "Done")}
                                    onTaskClick={handleTaskClick}
                                />
                            </div>
                        ) : (
                            <TaskColumn
                                title={taskFilter}
                                tasks={filteredTasks}
                                onTaskClick={handleTaskClick}
                                isFullWidth
                            />
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            <CreateTaskDialog
                open={isCreateTask}
                onOpenChange={setIsCreateTask}
                projectId={projectId!}
                projectMembers={project.members as any}
            />
        </div>
    );
};

interface TaskColumnProps {
    title: string;
    tasks: Task[];
    onTaskClick: (taskId: string) => void;
    isFullWidth?: boolean;
}

export const TaskColumn = ({
    title,
    tasks,
    onTaskClick,
    isFullWidth,
}: TaskColumnProps) => {
    return (
        <div
            className={
                isFullWidth
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    : ""
            }
        >
            <div className={cn("space-y-4", !isFullWidth ? "h-full" : "col-span-full mb-4")}>
                {!isFullWidth && (
                    <div className="flex items-center justify-between">
                        <h1 className="font-medium">{title}</h1>
                        <Badge variant="outline">{tasks.length}</Badge>
                    </div>
                )}
                <div
                    className={cn(
                        "space-y-3",
                        isFullWidth && "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    )}
                >
                    {tasks.length === 0 ? (
                        <div className="text-center text-sm text-muted-foreground">
                            No Tasks yet
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <TaskCard key={task._id} task={task} onClick={() => onTaskClick(task._id)} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

const TaskCard = ({ task, onClick }: { task: Task; onClick: () => void }) => {

    const { mutate, isPending } = useUpdateTaskStatusMutation();

    const statushandler = (value: string) => {
        mutate(
            { taskId: task._id, status: value as TaskStatus },
            {
                onSuccess: (data) => {
                    toast.success("Status updated successfully!");

                    queryClient.invalidateQueries({
                        queryKey: ["project", task.project],
                    });

                    if (data.workspace) {
                        queryClient.invalidateQueries({
                            queryKey: ["workspace", data.workspace],
                        });
                    }
                },
                onError: (error: any) => {
                    const errorMessage =
                        error.response?.data?.message || "Failed to update";
                    toast.error(errorMessage);
                    console.error(error);
                },
            }
        );
    };

    return (
        <>
            {isPending && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <CustomLoader />
                </div>
            )}
            <Card
                onClick={onClick}
                className="cursor-pointer hover:shadow-md transition-all duration-300 hover:translate-y-1"
            >
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <Badge className={
                            task.priority === "High" ? "bg-red-500 text-white" : task.priority === "Medium" ? "bg-orange-500 text-white" : "bg-slate-500 text-white"
                        }>
                            {task.priority}
                        </Badge>
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                            {task.status !== "To Do" && (
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className="p-1 hover:bg-transparent cursor-pointer"
                                    onClick={() => statushandler("To Do")}
                                    title="Mark as To Do"
                                >
                                    <AlertCircle className={cn("size-4")} />
                                    <span className="sr-only">Mark as To Do</span>
                                </Button>
                            )}
                            {task.status !== "In Progress" && (
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className="p-1 hover:bg-transparent cursor-pointer"
                                    onClick={() => statushandler("In Progress")}
                                    title="Mark as In Progress"
                                >
                                    <Clock className={cn("size-4")} />
                                    <span className="sr-only">Mark as In Progress</span>
                                </Button>
                            )}
                            {task.status !== "Done" && (
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className="p-1 hover:bg-transparent cursor-pointer"
                                    onClick={() => statushandler("Done")}
                                    title="Mark as Done"
                                >
                                    <CheckCircleIcon className={cn("size-4")} />
                                    <span className="sr-only">Mark as Done</span>
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <h4 className="ont-medium mb-2">{task.title}</h4>
                    {task.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{task.description}</p>
                    )}

                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            {task.assignees && task.assignees.length > 0 && (
                                <div className="flex -space-x-2">
                                    {task.assignees.slice(0, 5).map((member) => (
                                        <Avatar
                                            key={member._id}
                                            className="relative size-8 bg-gray-700 rounded-full border-2 border-background overflow-hidden"
                                            title={member.name}
                                        >
                                            <AvatarImage src={member.profilePicture} />
                                            <AvatarFallback>
                                                {member.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                    ))}
                                    {task.assignees.length > 6 && (
                                        <span className="text-xs text-muted-foreground">
                                            + {task.assignees.length - 5}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                        {task.dueDate && (
                            <div className="text-xs text-muted-foreground flex items-center">
                                <Calendar className="size-3 mr-1" />
                                {format(new Date(task.dueDate), "MMM d, yyyy")}
                            </div>
                        )}
                    </div>
                    {task.subtasks && task.subtasks.length > 0 && (
                        <div className="mt-2 text-xs text-muted-foreground">
                            {task.subtasks.filter((subtask) => subtask.completed).length} / {" "}
                            {task.subtasks.length} subtasks
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
};

export default ProjectDetails;
