import type { ActionType } from "@/types";
import {
    Building2,
    CheckCircle2,
    CheckSquare,
    FileEdit,
    FolderEdit,
    FolderPlus,
    LogIn,
    MessageSquare,
    Upload,
    UserMinus,
    UserPlus,
    ClipboardList,
    Flag,
} from "lucide-react";

export const getActivityIcon = (action: ActionType) => {
    switch (action) {
        case "created_task":
            return (
                <div className="bg-emerald-600/10 p-1 rounded-md">
                    <ClipboardList className="h-5 w-5 text-emerald-500" />
                </div>
            );
        case "created_subtask":
            return (
                <div className="bg-teal-600/10 p-1 rounded-md">
                    <CheckSquare className="h-5 w-5 text-teal-500" />
                </div>
            );
        case "updated_task":
        case "updated_subtask":
            return (
                <div className="bg-blue-600/10 p-1 rounded-md">
                    <FileEdit className="h-5 w-5 text-blue-500" />
                </div>
            );
        case "completed_task":
            return (
                <div className="bg-green-600/10 p-1 rounded-md">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
            );
        case "create_project":
            return (
                <div className="bg-indigo-600/10 p-1 rounded-md">
                    <FolderPlus className="h-5 w-5 text-indigo-500" />
                </div>
            );
        case "updated_project":
            return (
                <div className="bg-blue-500/10 p-1 rounded-md">
                    <FolderEdit className="h-5 w-5 text-blue-500" />
                </div>
            );
        case "completed_project":
            return (
                <div className="bg-green-500/10 p-1 rounded-md">
                    <Flag className="h-5 w-5 text-green-500" />
                </div>
            );
        case "created_workspace":
            return (
                <div className="bg-purple-600/10 p-1 rounded-md">
                    <Building2 className="h-5 w-5 text-purple-500" />
                </div>
            );
        case "added_comment":
            return (
                <div className="bg-cyan-600/10 p-1 rounded-md">
                    <MessageSquare className="h-5 w-5 text-cyan-500" />
                </div>
            );
        case "added_member":
            return (
                <div className="bg-emerald-600/10 p-1 rounded-md">
                    <UserPlus className="h-5 w-5 text-emerald-500" />
                </div>
            );
        case "removed_member":
            return (
                <div className="bg-red-600/10 p-1 rounded-md">
                    <UserMinus className="h-5 w-5 text-red-500" />
                </div>
            );
        case "joined_workspace":
            return (
                <div className="bg-sky-600/10 p-1 rounded-md">
                    <LogIn className="h-5 w-5 text-sky-500" />
                </div>
            );
        case "added_attachment":
            return (
                <div className="bg-orange-600/10 p-1 rounded-md">
                    <Upload className="h-5 w-5 text-orange-500" />
                </div>
            );
        default:
            return null;
    }
};
