import type { Subtask } from "@/types"
import { Checkbox } from "../ui/checkbox"
import { cn } from "@/lib/utils"
import { Input } from "../ui/input"
import { useState } from "react"
import { Button } from "../ui/button"
import { useAddSubTaskMutation, useUpdateSubTaskMutation } from "@/hooks/use-task"
import { toast } from "sonner"
import { Loader } from "lucide-react"

const SubTaskDetails = ({ subTasks, taskId }: { subTasks: Subtask[], taskId: string }) => {

  const { mutate: addSubtask, isPending } = useAddSubTaskMutation();
  const { mutate: updateSubTask, isPending: isUpdating } = useUpdateSubTaskMutation();

  const [newSubTask, setnewSubTask] = useState<string>('')

  const handleToggleTask = (subTaskId: string, checked: boolean) => {
    updateSubTask({ taskId, subTaskId, completed: checked }, {
      onSuccess: () => {
        setnewSubTask("")
        toast.success("Sub task updated successfully!")
      },
      onError: (error: any) => {
        const errorMessage = error.response.data.message || "Something went wrong";
        toast.error(errorMessage);
        console.log(error);
      }
    })
  }

  const handleAddSubTask = () => {
    addSubtask({ taskId, title: newSubTask }, {
      onSuccess: () => {
        setnewSubTask("")
        toast.success("Sub task added successfully!")
      },
      onError: (error: any) => {
        const errorMessage = error.response.data.message || "Something went wrong";
        toast.error(errorMessage);
        console.log(error);
      }
    })
  }

  console.log(subTasks)

  return (
    <div className="mb-6 mt-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-0">
        Sub Tasks
      </h3>
      <div className="space-y-2 mb-4">
        {subTasks.length > 0 ? (
          subTasks.map((subtask) => (
            <div key={subtask._id} className="flex items-center space-x-2">
              <Checkbox
                key={subtask._id}
                checked={subtask.completed}
                disabled={isPending}
                onCheckedChange={(checked) => handleToggleTask(subtask._id, !!checked)}
              />
              <label
                className={cn("text-sm", subtask.completed ? "line-through text-muted-foreground" : "")}
              >
                {
                  subtask.title
                }
              </label>
            </div>
          ))
        ) : (
          <div className="text-sm text-muted-foreground">
            No sub tasks
          </div>
        )}
      </div>
      <div className="flex">
        <Input
          placeholder="Add a sub task"
          value={newSubTask}
          onChange={(e) => setnewSubTask(e.target.value)}
          className="mr-1"
        />
        <Button className="cursor-pointer hover:bg-blue-700 mt-1" disabled={isPending || newSubTask.length < 1} onClick={handleAddSubTask}>{isPending ? <Loader className="h-4 w-4 animate-spin" /> : "Add"}</Button>
      </div>
    </div>
  )
}

export default SubTaskDetails
