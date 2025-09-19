import CustomLoader from "@/components/Loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetMyTaskQuery } from "@/hooks/use-task";
import type { Task } from "@/types";
import { format } from "date-fns";
import { ArrowUpRight, CheckCircle, Clock, FilterIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

const MyTasks = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const initialFilter = searchParams.get("filter") || "all";
    const initalSort = searchParams.get("sort") || "desc";
    const intialSearch = searchParams.get("search") || "";

    const [filter, setfilter] = useState<string>(initialFilter);
    const [sortDirection, setsortDirection] = useState<"asc" | "desc">(
        initalSort === "asc" ? "asc" : "desc"
    );
    const [search, setsearch] = useState<string>(intialSearch);

    const { data: myTasks, isPending } = useGetMyTaskQuery() as {
        data: Task[];
        isPending: boolean;
    };

    // ✅ Keep hooks outside conditionals
    useEffect(() => {
        const params: Record<string, string> = {};

        searchParams.forEach((value, key) => {
            params[key] = value;
        });

        params.filter = filter;
        params.sort = sortDirection;
        params.search = search;

        setSearchParams(params, { replace: true });
    }, [filter, sortDirection, search]);

    useEffect(() => {
        const urlFilter = searchParams.get("filter") || "all";
        const urlSort = searchParams.get("sort") || "desc";
        const urlSearch = searchParams.get("search") || "";

        if (urlFilter !== filter) setfilter(urlFilter);
        if (urlSort !== sortDirection)
            setsortDirection(urlSort === "asc" ? "asc" : "desc");
        if (urlSearch !== search) setsearch(urlSearch);
    }, [searchParams]);

    if (isPending) {
        return <CustomLoader />;
    }

    const filteredTasks =
        myTasks?.length > 0
            ? myTasks
                .filter((task) => {
                    if (filter === "all") return true;
                    if (filter === "todo") return task.status === "To Do";
                    if (filter === "inProgress")
                        return task.status === "In Progress";
                    if (filter === "done") return task.status === "Done";
                    if (filter === "achieved") return task.isArchieved === true;
                    if (filter === "high") return task.priority === "High";

                    return true;
                })
                .filter(
                    (task) =>
                        task.title
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                        task.description
                            ?.toLowerCase()
                            .includes(search.toLowerCase())
                )
            : [];

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (a.dueDate && b.dueDate) {
            return sortDirection === "asc"
                ? new Date(a.dueDate).getTime() -
                new Date(b.dueDate).getTime()
                : new Date(b.dueDate).getTime() -
                new Date(a.dueDate).getTime();
        }
        return 0;
    });

    const todoTasks = sortedTasks.filter((task) => task.status === "To Do");
    const inProgressTask = sortedTasks.filter(
        (task) => task.status === "In Progress"
    );
    const doneTasks = sortedTasks.filter((task) => task.status === "Done");

    return (
        <div className="space-y-6">
            <div className="flex items-start md:items-center justify-between">
                <h1 className="text-2xl font-bold">My Tasks</h1>
                <div className="flex flex-col items-start md:flex-row gap-2">
                    <Button
                        variant={"outline"}
                        className="cursor-pointer"
                        onClick={() =>
                            setsortDirection(
                                sortDirection === "asc" ? "desc" : "asc"
                            )
                        }
                    >
                        {sortDirection === "asc"
                            ? "Oldest First"
                            : "Newest First"}
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant={"outline"}>
                                <FilterIcon className="w-4 h-4" /> Filter
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuLabel>Filter Tasks</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setfilter("all")}>
                                All
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setfilter("todo")}>
                                To Do
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => setfilter("inProgress")}
                            >
                                In Progress
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => setfilter("achieved")}
                            >
                                Achieved
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setfilter("done")}>
                                Done
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            <Input
                placeholder="Search Tasks...."
                value={search}
                onChange={(e) => setsearch(e.target.value)}
                className="max-w-md"
            />

            <Tabs defaultValue="list">
                <TabsList>
                    <TabsTrigger value="list">List</TabsTrigger>
                    <TabsTrigger value="board">Board</TabsTrigger>
                </TabsList>
                <TabsContent value="list">
                    <Card>
                        <CardHeader>
                            <CardTitle>My Tasks</CardTitle>
                            <CardDescription>
                                {myTasks?.length} tasks assigned to you
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y">
                                {sortedTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        className="p-4 hover:bg-muted/50"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-2 gap-3">
                                            <div className="flex">
                                                <div className="flex mr-2">
                                                    {task.status === "Done" ? (
                                                        <CheckCircle className="size-4 text-green-500" />
                                                    ) : (
                                                        <Clock className="size-4 text-yellow-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <Link
                                                        to={`/workspaces/${task.project.workspace}/projects/${task.project._id}/task/${task._id}`}
                                                        className="font-medium hover:text-primary hover:underline transition-colors flex items-center"
                                                    >
                                                        {task.title}
                                                        <ArrowUpRight className="size-4 ml-1" />
                                                    </Link>
                                                    <div className="flex items-center space-x-2 mt-1">
                                                        <Badge
                                                            variant={
                                                                task.status ===
                                                                    "Done"
                                                                    ? "default"
                                                                    : "outline"
                                                            }
                                                        >
                                                            {task.status}
                                                        </Badge>
                                                        {task.priority && (
                                                            <Badge
                                                                variant={
                                                                    task.priority ===
                                                                        "High"
                                                                        ? "destructive"
                                                                        : "secondary"
                                                                }
                                                            >
                                                                {task.priority}
                                                            </Badge>
                                                        )}
                                                        {task.isArchieved && (
                                                            <Badge variant="outline">
                                                                Archived
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-sm text-muted-foreground space-y-1">
                                                {task.dueDate && (
                                                    <div>
                                                        Due:{" "}
                                                        {format(
                                                            task.dueDate,
                                                            "PPPP"
                                                        )}
                                                    </div>
                                                )}
                                                <div>
                                                    Project{" "}
                                                    <span className="font-medium">
                                                        {task.project.title}
                                                    </span>
                                                </div>
                                                <div>
                                                    Modified on :{" "}
                                                    {format(
                                                        task.updatedAt,
                                                        "PPPP"
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {sortedTasks?.length === 0 && (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                        No Task Found
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="board">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                title: "To Do",
                                tasks: todoTasks,
                                color: "bg-blue-500",
                            },
                            {
                                title: "In Progress",
                                tasks: inProgressTask,
                                color: "bg-yellow-500",
                            },
                            {
                                title: "Done",
                                tasks: doneTasks,
                                color: "bg-green-500",
                            },
                        ].map((col) => (
                            <Card
                                key={col.title}
                                className="rounded-2xl shadow-md border border-gray-200"
                            >
                                <CardHeader className="pb-2">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <span
                                                className={`w-2.5 h-2.5 rounded-full ${col.color}`}
                                            ></span>
                                            {col.title}
                                        </CardTitle>
                                        <Badge variant="outline">
                                            {col.tasks.length}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-3 space-y-3 max-h-[650px] overflow-y-auto custom-scrollbar">
                                    {col.tasks.length > 0 ? (
                                        col.tasks.map((task) => (
                                            <Card
                                                key={task._id}
                                                className="rounded-xl border transition-all duration-200"
                                            >
                                                <Link
                                                    to={`/workspaces/${task.project.workspace}/projects/${task.project._id}/task/${task._id}`}
                                                    className="block p-3"
                                                >
                                                    <h2 className="font-semibold text-base mb-1 line-clamp-1">
                                                        {task.title}
                                                    </h2>
                                                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                                        {task.description ||
                                                            "No Description"}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            {task.priority && (
                                                                <Badge
                                                                    variant={
                                                                        task.priority ===
                                                                            "High"
                                                                            ? "destructive"
                                                                            : "secondary"
                                                                    }
                                                                    className="text-xs"
                                                                >
                                                                    {task.priority}
                                                                </Badge>
                                                            )}
                                                            {task.isArchieved && (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-xs"
                                                                >
                                                                    Archived
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        {task.dueDate && (
                                                            <span className="text-xs text-muted-foreground">
                                                                {format(
                                                                    task.dueDate,
                                                                    "PP"
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                </Link>
                                            </Card>
                                        ))
                                    ) : (
                                        <div className="p-6 text-center text-sm text-muted-foreground border border-dashed rounded-lg">
                                            No Tasks Found
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default MyTasks;
