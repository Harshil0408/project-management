import { useState, useEffect } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Edit, Loader } from "lucide-react";
import { useUpdateTaskTitleMutation } from "@/hooks/use-task";
import { toast } from "sonner";

const TaskTitle = ({ title, taskId }: { title: string; taskId: string }) => {
    const [isEditing, setisEditing] = useState<boolean>(false);
    const [newTitle, setnewTitle] = useState(title);

    const { mutate, isPending } = useUpdateTaskTitleMutation();

    useEffect(() => {
        setnewTitle(title);
    }, [title]);

    const updateTitle = () => {
        mutate(
            { taskId, title: newTitle },
            {
                onSuccess: () => {
                    setisEditing(false);
                    setnewTitle(newTitle);
                    toast.success("Title updated successfully");
                },
                onError: (error: any) => {
                    const errorMessage = error.response?.data?.message || "Something went wrong";
                    toast.error(errorMessage);
                    console.error(error);
                },
            }
        );
    };

    const handleCancel = () => {
        setnewTitle(title);
        setisEditing(false);
    };

    return (
        <div className="flex items-center gap-2">
            {isEditing ? (
                <Input
                    className="text-xl! font-semibold w-full min-w-3xl"
                    value={newTitle}
                    onChange={(e) => setnewTitle(e.target.value)}
                />
            ) : (
                <h2 className="text-xl flex-1 font-semibold">{title}</h2>
            )}
            {isEditing ? (
                <>
                    <Button
                        className="py-0 cursor-pointer hover:bg-blue-700"
                        size={"sm"}
                        onClick={updateTitle}
                        disabled={isPending}
                    >
                        {isPending ? <Loader className="w-4 h-4 animate-spin" /> : "Save"}
                    </Button>
                    <Button
                        className="py-0 cursor-pointer hover:bg-blue-700"
                        size={"sm"}
                        onClick={handleCancel}
                        disabled={isPending}
                    >
                        Cancel
                    </Button>
                </>
            ) : (
                <Edit className="size-3 cursor-pointer" onClick={() => setisEditing(true)} />
            )}
        </div>
    );
};

export default TaskTitle;
