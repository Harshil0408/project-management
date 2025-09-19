import { Project } from "../models/project.schema.js";
import { Task } from "../models/task.schema.js";
import { Workspace } from "../models/workspace.schema.js";

const createProject = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        const { title, description, status, startDate, dueDate, tags, members } = req.body;

        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({
                message: "Workspace not found"
            });
        }

        const isMember = workspace.members.some((member) => member.user.toString() === req.user._id.toString());

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this workspace"
            })
        }

        const tagArray = tags ? tags.split(',') : [];

        const newProject = await Project.create({
            title,
            description,
            status,
            startDate,
            dueDate,
            tags: tagArray,
            workspace: workspaceId,
            members,
            createdBy: req.user._id
        });

        workspace.projects.push(newProject._id);
        await workspace.save();

        return res.status(201).json(newProject)

    } catch (error) {
        console.log("Error in create project controller", error)
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

const getProjectDetails = async (req, res) => {
    try {
        const { projectId } = req.params;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(500).json({
                message: "Project not found"
            })
        };

        const isMember = project.members.some((member) => member.user.toString() === req.user._id.toString());

        if (!isMember) {
            return res.status(403).json({
                message: "You are not member of this project."
            })
        };

        return res.status(200).json(project);

    } catch (error) {
        console.log("Error in getproject details controller", error);
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}

const getProjectTasks = async (req, res) => {
    try {
        const { projectId } = req.params;

        // Populate members.user with specific fields
        const project = await Project.findById(projectId)
            .populate("members.user", "name email profilePicture");

        if (!project) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        // Check if logged-in user is a project member
        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project.",
            });
        }

        // Fetch tasks related to the project
        const tasks = await Task.find({
            project: projectId,
            isArchieved: false,
        })
            .populate("assignees", "name profilePicture")
            .sort({ createdAt: -1 });

        // Send a clean JSON response
        return res.status(200).json({
            project: project.toObject(), // ensures full JSON, not [Object]
            tasks,
        });
    } catch (error) {
        console.error("Error in getProjectTasks controller:", error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export {
    createProject,
    getProjectDetails,
    getProjectTasks
}