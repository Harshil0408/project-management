import { workspaceSchema } from "@/lib/schema";
import { COLOR_OPTIONS } from "@/utils/constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from 'zod'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Loader } from "lucide-react";
import { useCreateWorkSpace } from "@/hooks/use-workspace";
import { toast } from "sonner";
import { useNavigate } from "react-router";

interface CreateWorkspaceProps {
    isCreatingWorkSpace: boolean;
    setisCreatingWorkSpace: (isCreatingWorkSpace: boolean) => void;
}

export type WorkspaceForm = z.infer<typeof workspaceSchema>

const CreateWorkspace = ({ isCreatingWorkSpace, setisCreatingWorkSpace }: CreateWorkspaceProps) => {

    const { mutate, isPending } = useCreateWorkSpace();
    const navigate = useNavigate();

    const form = useForm<WorkspaceForm>({
        resolver: zodResolver(workspaceSchema),
        defaultValues: {
            name: '',
            color: COLOR_OPTIONS[0],
            description: ''
        }
    })


    const onFormSubmit = (data: WorkspaceForm) => {
        mutate(data, {
            onSuccess: (data: any) => {
                form.reset();
                setisCreatingWorkSpace(false);
                toast.success("Workspace created successfully!")
                navigate(`/workspaces/${data._id}`)
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message;
                toast.error(errorMessage)
                console.log(error)
            }
        })
    }

    return (
        <Dialog
            open={isCreatingWorkSpace}
            onOpenChange={setisCreatingWorkSpace}
            modal={true}
        >
            <DialogContent className="max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create Workspace</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onFormSubmit)}>
                        <div className="space-y-4 py-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="Workspace Name" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea {...field} placeholder="Workspace Description" rows={3} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="color"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Color</FormLabel>
                                        <FormControl>
                                            <div className="flex gap-3 flex-wrap">
                                                {COLOR_OPTIONS.map((color) => (
                                                    <div
                                                        key={color}
                                                        className={cn("w-6 h-6 rounded-full cursor-pointer hover:opacity-80 transition-all duration-300", field.value === color && "ring-2 ring-offset-2 ring-blue-500")}
                                                        style={{ backgroundColor: color }}
                                                        onClick={() => field.onChange(color)}
                                                    />
                                                ))}
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isPending} className="cursor-pointer hover:bg-blue-700 w-18">
                                {isPending ? <Loader className="w-4 h-4 animate-spin" /> : "Create"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default CreateWorkspace
