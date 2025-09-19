import { useState, useEffect } from "react";
import type { TaskPriority } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useUpdateTaskPriorityMutation } from "@/hooks/use-task";
import { toast } from "sonner";
import CustomLoader from "../Loader";

const TaskPrioritySelector = ({
    priority,
    taskId,
}: {
    priority: TaskPriority;
    taskId: string;
}) => {
    const [localPriority, setlocalPriority] = useState<TaskPriority>(priority);

    const { mutate, isPending } = useUpdateTaskPriorityMutation();

    useEffect(() => {
        setlocalPriority(priority);
    }, [priority]);

    const handlePriorityChange = (value: string) => {
        setlocalPriority(value as TaskPriority);

        mutate(
            { taskId, priority: value as TaskPriority },
            {
                onSuccess: () => {
                    toast.success("Priority updated successfully!");
                },
                onError: (error: any) => {
                    const errorMessage = error.response?.data?.message || "Failed to update";
                    toast.error(errorMessage);
                    console.error(error);

                    setlocalPriority(priority);
                },
            }
        );
    };

    return (
        <Select value={localPriority || ''} onValueChange={handlePriorityChange}>
            <SelectTrigger className="w-[180px] cursor-pointer" disabled={isPending}>
                {isPending && <CustomLoader />}
                <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
            </SelectContent>
        </Select>
    );
};

export default TaskPrioritySelector;
