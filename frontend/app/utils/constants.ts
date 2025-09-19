import type { ProjectStatus, TaskStatus } from "@/types";
import { CheckCircle2, LayoutDashboard, ListCheck, Settings, Users } from "lucide-react";

export const navItems = [
    {
        title: "Dashboard",
        href: '/dashboard',
        icon: LayoutDashboard
    },
    {
        title: "Workspaces",
        href: '/workspaces',
        icon: Users
    },
    {
        title: "My Tasks",
        href: '/my-tasks',
        icon: ListCheck
    },
    {
        title: "Members",
        href: '/members',
        icon: Users
    },
    {
        title: "Achieved",
        href: '/achieved',
        icon: CheckCircle2
    },
    {
        title: "Settings",
        href: '/settings',
        icon: Settings
    },
];

export const COLOR_OPTIONS = [
    "#FF5733",
    "#33C1FF",
    "#28A745",
    "#FFC300",
    "#8E44AD",
    "#E67E22",
    "#2ECC71",
    "#34495E",
];

export const getTaskColorStatus = (status: ProjectStatus) => {
    switch (status) {
        case "In Progress":
            return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300  px-3 py-1";
        case "Completed":
            return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-3 py-1";
        case "Cancelled":
            return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 px-3 py-1";
        case "On Hold":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1";
        case "Planning":
            return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 px-3 py-1";
        default:
            return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300 px-3 py-1";
    }
}

export const getProjectProgress = (tasks: { status: TaskStatus }[]) => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((task) => task?.status === "Done").length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return progress;
}