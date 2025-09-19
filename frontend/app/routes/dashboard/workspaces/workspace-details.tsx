import CustomLoader from "@/components/Loader";
import CreateProjectDialog from "@/components/project/create-project-dialog";
import InviteMemberDialog from "@/components/workspace/invite-members-dialog";
import ProjectList from "@/components/workspace/projectlist";
import WorkspaceHeader from "@/components/workspace/workspaceheader";
import { useGetWorkspaceQuery } from "@/hooks/use-workspace";
import type { Project, Workspace } from "@/types";
import { useState } from "react";
import { data, useParams } from "react-router"

const WorkspaceDetails = () => {

  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [isCreateProject, setisCreateProject] = useState<boolean>(false);
  const [isInviteMember, setisInviteMember] = useState<boolean>(false);

  if (!workspaceId) {
    return <div>No workspace found!</div>
  }

  const { data, isLoading } = useGetWorkspaceQuery(workspaceId) as {
    data: {
      workspace: Workspace;
      projects: Project[];
    };
    isLoading: boolean;
  }

  if (isLoading) {
    return <CustomLoader />;
  }

  return (
    <div className="space-y-8">
      <WorkspaceHeader
        workspace={data?.workspace}
        members={data?.workspace?.members as any}
        onCreateProject={() => setisCreateProject(true)}
        onInviteMember={() => { setisInviteMember(true) }}
      />
      <ProjectList
        workspaceId={workspaceId}
        projects={data.projects}
        onCreateProject={() => setisCreateProject(true)}
      />
      <CreateProjectDialog
        isOpen={isCreateProject}
        onOpenChange={setisCreateProject}
        workspaceId={workspaceId}
        workspaceMembers={data.workspace.members as any}
      />
      <InviteMemberDialog
        isOpen={isInviteMember}
        onOpenChange={setisInviteMember}
        workspaceId={workspaceId}
      />
    </div>
  )
}

export default WorkspaceDetails
