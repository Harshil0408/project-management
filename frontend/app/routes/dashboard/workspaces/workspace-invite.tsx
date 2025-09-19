import CustomLoader from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import WorkspaceAvatar from '@/components/workspace/workspaceAvatar';
import { useAcceptGenerateInvitationMutation, useAcceptInvitationByTokenMutation, useGetWorkspaceDetailsQuery } from '@/hooks/use-workspace';
import type { Workspace } from '@/types';
import React from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { toast } from 'sonner';

const WorkspaceInvite = () => {

    const { workspaceId } = useParams();

    const [searchParams] = useSearchParams();

    const token = searchParams.get("tk");

    const navigate = useNavigate();

    const { data: workspace, isLoading } = useGetWorkspaceDetailsQuery(workspaceId!) as {
        data: Workspace;
        isLoading: boolean
    };

    const { mutate: acceptInviteByToken, isPending: acceptInviteByTokenIsPending } = useAcceptInvitationByTokenMutation();
    const { mutate: acceptGenerateInvitation, isPending: acceptGenerateInvitationIsPending } = useAcceptGenerateInvitationMutation();

    const handleAcceptInvite = () => {
        if (!workspaceId) return;

        if (token) {
            acceptInviteByToken(token, {
                onSuccess: () => {
                    toast.success("Invitaion Accepted");
                    navigate(`/workspaces/${workspaceId}`);
                },
                onError: (error: any) => {
                    const errorMessage = error.response?.data?.message;
                    console.log(error);
                    toast.error(errorMessage || "Something went wrong!")
                }
            })
        } else {
            acceptGenerateInvitation(workspaceId, {
                onSuccess: () => {
                    toast.success("Invitaion Accepted");
                    navigate(`/workspaces/${workspaceId}`);
                },
                onError: (error: any) => {
                    const errorMessage = error.response?.data?.message;
                    console.log(error);
                    toast.error(errorMessage || "Something went wrong!")
                }
            })
        }
    }

    const handleDeclineInvite = () => {
        toast.info("Invitation Desclined")
        navigate("/workspaces")
    }

    if (!workspaceId) {
        return <div>Workspace not found!</div>
    }

    if (isLoading) {
        return <CustomLoader />
    }

    if (!workspace) {
        return (
            <div className='flex items-center justify-center h-screen'>
                <Card className='max-w-md'>
                    <CardTitle>Invalid Invitation</CardTitle>
                    <CardDescription>
                        This workspace invitation is invalid or expired
                    </CardDescription>
                    <CardContent>
                        <Button onClick={() => navigate('/workspaces')} className='w-full'>
                            Go To Workspaces
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className='flex items-center justify-center h-screen'>
            <Card className='max-w-md w-full'>
                <CardHeader>
                    <div className='flex items-center gap-3 mb-2'>
                        <WorkspaceAvatar name={workspace.name} color={workspace.color} />
                        <CardTitle>{workspace.name}</CardTitle>
                    </div>
                    <CardDescription>
                        You've been invited to join the "<strong>{workspace.name}</strong>"
                        workspace.
                    </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                    {workspace.description && (
                        <p className='text-sm text-muted-foreground'>
                            {workspace.description}
                        </p>
                    )}
                    <div className='flex gap-3'>
                        <Button
                            variant={"default"}
                            className='flex-1 cursor-pointer bg-green-500 hover:bg-green-600'
                            onClick={handleAcceptInvite}
                            disabled={acceptInviteByTokenIsPending || acceptGenerateInvitationIsPending}
                        >
                            {acceptInviteByTokenIsPending || acceptGenerateInvitationIsPending ? "Joining..." : "Accept Invitation"}
                        </Button>
                        <Button
                            variant={"outline"}
                            className='flex-1 cursor-pointer'
                            onClick={handleDeclineInvite}
                            disabled={acceptInviteByTokenIsPending || acceptGenerateInvitationIsPending}
                        >
                            Decline
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default WorkspaceInvite
