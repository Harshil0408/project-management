import type { Project } from "@/types";
import NodataFound from "./No-data-found";
import ProjectCard from "../project/project-card";

interface ProjectListProps {
    workspaceId: string;
    projects: Project[];
    onCreateProject: () => void;
}

const ProjectList = ({ workspaceId, projects, onCreateProject }: ProjectListProps) => {
    return (
        <div>
            <h3 className="text-xl font-medium mb-4">Projects</h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects.length === 0 ? (
                    <NodataFound
                        title="No projects found"
                        description="Create a project to get started"
                        buttonText="Create Project"
                        buttonAction={onCreateProject}
                    />
                ) : (
                    projects.map((project) => (
                        <ProjectCard
                            key={project._id}
                            project={project}
                            progress={project.progress}
                            workspaceId={workspaceId}
                        />
                    ))
                )}
            </div>
        </div>
    )
}

export default ProjectList
