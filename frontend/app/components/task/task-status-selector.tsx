import { useState, useEffect } from "react";
import type { TaskStatus } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useUpdateTaskStatusMutation } from "@/hooks/use-task";
import { toast } from "sonner";
import CustomLoader from "../Loader";

const TaskStatusSelector = ({
    status,
    taskId,
}: {
    status: TaskStatus;
    taskId: string;
}) => {
    const [localStatus, setLocalStatus] = useState<TaskStatus>(status);

    const { mutate, isPending } = useUpdateTaskStatusMutation();

    useEffect(() => {
        setLocalStatus(status);
    }, [status]);

    const handleStatusChange = (value: string) => {
        setLocalStatus(value as TaskStatus);

        mutate(
            { taskId, status: value as TaskStatus },
            {
                onSuccess: () => {
                    toast.success("Status updated successfully!");
                },
                onError: (error: any) => {
                    const errorMessage = error.response?.data?.message || "Failed to update";
                    toast.error(errorMessage);
                    console.error(error);

                    setLocalStatus(status);
                },
            }
        );
    };

    return (
        <Select value={localStatus} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[180px] cursor-pointer" disabled={isPending}>
                {isPending && <CustomLoader />}
                <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="To Do">To do</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Done">Done</SelectItem>
            </SelectContent>
        </Select>
    );
};

export default TaskStatusSelector;
