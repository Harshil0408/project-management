import { useState, useEffect } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Edit, Loader } from "lucide-react";
import { useUpdateTaskDescriptionMutation } from "@/hooks/use-task";
import { toast } from "sonner";
import { Textarea } from "../ui/textarea";

const TaskDescription = ({ description, taskId }: { description: string; taskId: string }) => {
    const [isEditing, setisEditing] = useState<boolean>(false);
    const [newDescription, setnewDescription] = useState(description);

    const { mutate, isPending } = useUpdateTaskDescriptionMutation();

    useEffect(() => {
        setnewDescription(description);
    }, [description]);

    const updateDescription = () => {
        mutate(
            { taskId, description: newDescription },
            {
                onSuccess: () => {
                    setisEditing(false);
                    setnewDescription(newDescription);
                    toast.success("Description updated successfully");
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
        setnewDescription(description);
        setisEditing(false);
    };

    return (
        <div className="flex items-center gap-2">
            {isEditing ? (
                <Textarea
                    className="text-xl md:text-base text-pretty text-muted-foreground w-full min-w-3xl"
                    value={newDescription}
                    onChange={(e) => setnewDescription(e.target.value)}
                    disabled={isPending}
                />
            ) : (
                <h2 className="text-xl md:text-base text-pretty flex-1 text-muted-foreground">{description || "Enter Description"}</h2>
            )}
            {isEditing ? (
                <>
                    <Button
                        className="py-0 cursor-pointer hover:bg-blue-700"
                        size={"sm"}
                        onClick={updateDescription}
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

export default TaskDescription;
