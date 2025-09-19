import { inviteMembersSchema } from "@/lib/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { z } from 'zod'
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useState } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel } from "../ui/form";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Check, Copy, Mail } from "lucide-react";
import { Label } from "../ui/label";
import { useInvitationMemberMutation } from "@/hooks/use-workspace";
import { toast } from "sonner";

interface InviteMemberDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    workspaceId: string;
}

const ROLES = ["admin", "member", "viewer"] as const;

export type InviteMembersFormData = z.infer<typeof inviteMembersSchema>;

const InviteMemberDialog = ({ isOpen, onOpenChange, workspaceId }: InviteMemberDialogProps) => {

    const [inviteTab, setinviteTab] = useState("email");
    const [linkCopied, setlinkCopied] = useState<boolean>(false)

    const { mutate, isPending } = useInvitationMemberMutation();

    const form = useForm<InviteMembersFormData>({
        resolver: zodResolver(inviteMembersSchema),
        defaultValues: {
            email: '',
            role: 'member'
        }
    })

    const onFormSubmit = (data: InviteMembersFormData) => {
        if (!workspaceId) return;
        mutate({
            workspaceId,
            ...data
        }, {
            onSuccess: () => {
                toast.success("Invitation sent successfully!");
                form.reset();
                onOpenChange(false);
                setinviteTab("email");
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message;
                toast.error(errorMessage);
                console.log(error);
            }
        })
    };


    const handleCopyInviteLink = () => {
        navigator.clipboard.writeText(
            `${window.location.origin}/workspace-invite/${workspaceId}`
        );
        setlinkCopied(true);

        setTimeout(() => {
            setlinkCopied(false);
        }, 2000)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite to Workspace</DialogTitle>
                </DialogHeader>
                <Tabs defaultValue="email" value={inviteTab} onValueChange={setinviteTab}>
                    <TabsList>
                        <TabsTrigger value="email" disabled={isPending}>Send Email</TabsTrigger>
                        <TabsTrigger value="link" disabled={isPending}>Share Link</TabsTrigger>
                    </TabsList>
                    <TabsContent value="email">
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onFormSubmit)}>
                                        <div className="flex flex-col space-y-6 w-full">
                                            <FormField
                                                control={form.control}
                                                name="email"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Email Address</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="Enter Email" {...field} />
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="role"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Select Role</FormLabel>
                                                        <FormControl>
                                                            <div className="flex gap-3 flex-wrap">
                                                                {ROLES.map((role) => (
                                                                    <label
                                                                        key={role}
                                                                        className="flex items-center cursor-pointer gap-2"
                                                                    >
                                                                        <input
                                                                            type="checkbox"
                                                                            {...field}
                                                                            value={role}
                                                                            className="peer hidden"
                                                                            checked={field.value === role}
                                                                            onChange={() => field.onChange(role)}
                                                                        />
                                                                        <span className={cn(
                                                                            "w-7 h-7 rounded-full border-2 border-blue-300 flex items-center justify-center transition-all duration-300 hover:shadow-lg bg-blue-900",
                                                                            field.value === role && (
                                                                                "ring-2 ring-blue-500 ring-offset-2"
                                                                            )
                                                                        )}>
                                                                            {field.value === role && (
                                                                                <span className="w-2 h-2 rounded-full bg-white"></span>
                                                                            )}
                                                                        </span>
                                                                        <span className="capitalize">{role}</span>
                                                                    </label>
                                                                ))}
                                                            </div>
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <Button size={"lg"} disabled={isPending} className="mt-4 w-full cursor-pointer  hover:bg-blue-700">
                                            <Mail className="w-4 h-4 mr-2" />
                                            Send
                                        </Button>
                                    </form>
                                </Form>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="link">
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label>Share this link to invite people</Label>
                                <div className="flex items-center space-x-2">
                                    <Input
                                        readOnly
                                        value={`${window.location.origin}/workspace-invite/${workspaceId}`}
                                    />
                                    <Button onClick={handleCopyInviteLink} disabled={isPending} className="cursor-pointer hover:bg-blue-700">
                                        {linkCopied ? (
                                            <>
                                                <Check className="h-4 w-4" />
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Anyone with this link can join this workspace
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}

export default InviteMemberDialog
