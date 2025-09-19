import CustomLoader from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CreateWorkspace from '@/components/workspace/create-workspace';
import NodataFound from '@/components/workspace/No-data-found';
import WorkspaceAvatar from '@/components/workspace/workspaceAvatar';
import { useGetWorkspaces } from '@/hooks/use-workspace'
import type { Workspace } from '@/types';
import { format } from 'date-fns';
import { PlusCircle, Users } from 'lucide-react';
import React, { useState } from 'react'
import { Link } from 'react-router';

const Workspaces = () => {

    const [isCreatingWorkspace, setisCreatingWorkspace] = useState(false)
    const { data: workspaces, isLoading } = useGetWorkspaces() as {
        data: Workspace[];
        isLoading: boolean;
    };

    if (isLoading) {
        return <CustomLoader />
    }

    return (
        <div className='space-y-8'>
            <div className='flex justify-between items-center'>
                <h2 className='text-xl md:text-3xl font-semibold'>Workspaces</h2>
                <Button onClick={() => setisCreatingWorkspace(true)} className='cursor-pointer hover:bg-blue-700'>
                    <PlusCircle className='size-4 mr-2' />
                    New Workspace
                </Button>
            </div>
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
                {
                    workspaces.map((ws) => (
                        <WorkspaceCard key={ws._id} workspace={ws} />
                    ))
                }
                {
                    workspaces.length === 0 && (
                        <NodataFound
                            title='No workspace found'
                            description='Create a new workspace to get started'
                            buttonText='Create Workspace'
                            buttonAction={() => setisCreatingWorkspace(true)}
                        />
                    )
                }
            </div>
            <CreateWorkspace
                isCreatingWorkSpace={isCreatingWorkspace}
                setisCreatingWorkSpace={setisCreatingWorkspace}
            />
        </div>
    )
}

const WorkspaceCard = ({ workspace }: { workspace: Workspace }) => {
    return (
        <Link to={`/workspaces/${workspace._id}`}>
            <Card className='transition-all hover:shadow-md hover:-translate-y-1'>
                <CardHeader className='pb-2'>
                    <div className='flex items-center justify-between'>
                        <div className='flex gap-2'>
                            <WorkspaceAvatar name={workspace.name} color={workspace.color} />
                            <div>
                                <CardTitle>{workspace.name}</CardTitle>
                                <span className='text-xs text-muted-foreground'>
                                    Created at {format(workspace.createdAt, 'MMM d, yyyy h:mm:a')}
                                </span>
                            </div>
                        </div>
                        <div className='flex items-center text-muted-foreground'>
                            <Users className='size-4 mr-1' />
                            <span className='text-xs'>{workspace.members?.length}</span>
                        </div>
                    </div>
                    <CardDescription>
                        {workspace.description || "No Description"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className='text-sm text-muted-foreground'>
                        View workspace details and projects
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

export default Workspaces
