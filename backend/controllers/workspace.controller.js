import { recordActivity } from "../libs/index.js";
import { sendEmail } from "../libs/send-email.js";
import { Project } from "../models/project.schema.js";
import { User } from "../models/user.schema.js";
import { WorkspaceInvite } from "../models/workspace-invite.schema.js";
import { Workspace } from "../models/workspace.schema.js";
import jwt from 'jsonwebtoken'

const createWorkspace = async (req, res) => {
    try {
        const { name, description, color } = req.body;
        const workSpace = await Workspace.create({
            name,
            description,
            color,
            owner: req.user._id,
            members: [
                {
                    user: req.user._id,
                    role: "owner",
                    joinedAt: new Date()
                }
            ]
        });

        res.status(201).json(workSpace)

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}

const getWorkSpaces = async (req, res) => {
    try {
        const workSpaces = await Workspace.find({
            "members.user": req.user._id
        }).sort({ createdAt: -1 })

        res.status(200).json(workSpaces)
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}

const getWorkspaceDetails = async (req, res) => {
    try {
        const { workspaceId } = req.params;

        const workspace = await Workspace.findById(workspaceId).populate("members.user", "name email profilePicture");

        if (!workspace) {
            return res.status(500).json({
                message: "Workspace not found!"
            })
        };

        res.status(200).json(workspace);

    } catch (error) {
        console.log("Error in getWorkspaceDetails controller", error);
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}

const getWorkspaceProjects = async (req, res) => {
    try {
        const { workspaceId } = req.params;

        const workspace = await Workspace.findOne({
            _id: workspaceId,
            "members.user": req.user._id
        }).populate("members.user", "name email profilePicture");

        if (!workspace) {
            return res.status(404).json({
                message: "Workspace not found!"
            });
        };

        const projects = await Project.find({
            workspace: workspaceId,
            isArchieved: false,
            members: { $nin: [req.user._id] }
        })
            .sort({ createdAt: -1 });

        res.status(200).json({ projects, workspace })

    } catch (error) {
        console.log("Error in getWorkspaceProjects controller", error);
        res.status(500).json({
            message: "Internal server error!"
        });
    }
}

const getWorkspacestats = async (req, res) => {
    try {
        const { workspaceId } = req.params;

        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        const isMember = workspace.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );
        if (!isMember) {
            return res.status(403).json({ message: "You are not a member of this project." });
        }

        const [totalProjects, projects] = await Promise.all([
            Project.countDocuments({ workspace: workspaceId }),
            Project.find({ workspace: workspaceId, isArchieved: false })
                .populate("tasks", "title status dueDate project updatedAt isArchieved priority")
                .sort({ createdAt: -1 }),
        ]);

        const totalTasks = projects.reduce((acc, project) => acc + project.tasks.length, 0);
        const totalProjectInProgress = projects.filter((p) => p.status === "In Progress").length;
        const totalProjectCompleted = projects.filter((p) => p.status === "Completed").length;

        const totalTaskCompleted = projects.reduce(
            (acc, p) => acc + p.tasks.filter((t) => t.status === "Done").length,
            0
        );
        const totalTaskTodo = projects.reduce(
            (acc, p) => acc + p.tasks.filter((t) => t.status === "To Do").length,
            0
        );
        const totalTaskInProgress = projects.reduce(
            (acc, p) => acc + p.tasks.filter((t) => t.status === "In Progress").length,
            0
        );

        const tasks = projects.flatMap((p) => p.tasks);

        const today = new Date();
        const upcomingTasks = tasks.filter((task) => {
            if (!task.dueDate) return false;
            const taskDate = new Date(task.dueDate);
            return taskDate > today && taskDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        });

        const taskTrendData = [
            { name: 'Sun', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Mon', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Tue', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Wed', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Thu', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Fri', completed: 0, inProgress: 0, toDo: 0 },
            { name: 'Sat', completed: 0, inProgress: 0, toDo: 0 },
        ];

        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0); // normalize
            return d;
        }).reverse();

        for (const project of projects) {
            for (const task of project.tasks) {
                if (!task.updatedAt) continue;
                const taskDate = new Date(task.updatedAt);
                taskDate.setHours(0, 0, 0, 0);

                const dayInDate = last7Days.findIndex(
                    (d) =>
                        d.getDate() === taskDate.getDate() &&
                        d.getMonth() === taskDate.getMonth() &&
                        d.getFullYear() === taskDate.getFullYear()
                );

                if (dayInDate !== -1) {
                    const dayName = last7Days[dayInDate].toLocaleDateString("en-US", {
                        weekday: "short",
                    });

                    const dayData = taskTrendData.find((day) => day.name === dayName);
                    if (dayData) {
                        switch (task.status) {
                            case "Done":
                                dayData.completed++;
                                break;
                            case "In Progress":
                                dayData.inProgress++;
                                break;
                            case "To Do":
                                dayData.toDo++;
                                break;
                        }
                    }
                }
            }
        }

        const projectStatusData = [
            { name: "Completed", value: totalProjectCompleted, color: "#10b981" },
            { name: "In Progress", value: totalProjectInProgress, color: "#3b82f6" },
            { name: "Planning", value: totalProjects - (totalProjectCompleted + totalProjectInProgress), color: "#f59e0b" },
        ];

        const taskStatusData = [
            { name: "Completed", value: 0, color: "#10b981" },
            { name: "In Progress", value: 0, color: "#3b82f6" },
            { name: "Planning", value: 0, color: "#f59e0b" },
        ];
        for (const task of tasks) {
            switch (task.status) {
                case "Done":
                case "Completed":
                    taskStatusData[0].value++;
                    break;
                case "In Progress":
                    taskStatusData[1].value++;
                    break;
                case "Planning":
                case "To Do":
                    taskStatusData[2].value++;
                    break;
            }
        }

        const taskPriorityData = [
            { name: "High", value: 0, color: "#ef4444" },
            { name: "Medium", value: 0, color: "#f59e0b" },
            { name: "Low", value: 0, color: "#6b7280" },
        ];
        for (const task of tasks) {
            switch (task.priority) {
                case "High":
                    taskPriorityData[0].value++;
                    break;
                case "Medium":
                    taskPriorityData[1].value++;
                    break;
                case "Low":
                    taskPriorityData[2].value++;
                    break;
            }
        }

        const workspaceProductivityData = [];
        for (const project of projects) {
            const projectTasks = tasks.filter((t) => t.project.toString() === project._id.toString());
            const completedTasks = projectTasks.filter((t) => t.status === "Done" && !t.isArchieved);
            workspaceProductivityData.push({
                name: project.title,
                completed: completedTasks.length,
                total: projectTasks.length,
            });
        }

        const stats = {
            totalProjects,
            totalTasks,
            totalProjectInProgress,
            totalProjectCompleted,
            totalTaskCompleted,
            totalTaskTodo,
            totalTaskInProgress,
        };

        res.status(200).json({
            stats,
            taskTrendData,
            projectStatusData,
            taskStatusData,
            taskPriorityData,
            workspaceProductivityData,
            upcomingTasks,
            recentProjects: projects.slice(0, 5),
        });
    } catch (error) {
        console.log("Error in getWorkspacestats controller", error);
        res.status(500).json({ message: "Internal server error!" });
    }
};


const inviteUserToWorkspace = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        const { email, role } = req.body;

        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        const inviterInfo = workspace.members.find(
            (member) => member.user.toString() === req.user._id.toString()
        );

        if (!inviterInfo || !["admin", "owner"].includes(inviterInfo.role)) {
            return res.status(403).json({
                message: "You are not eligible to invite members to this workspace",
            });
        }

        const existingUser = await User.findOne({ email });

        if (!existingUser) {
            return res.status(400).json({ message: "User not found" });
        }

        const isMember = workspace.members.some(
            (member) => member.user.toString() === existingUser._id.toString()
        );

        if (isMember) {
            return res.status(403).json({ message: "User is already a member of this workspace." });
        }

        const isInvited = await WorkspaceInvite.findOne({
            user: existingUser._id,
            workspaceId: workspaceId,
        });

        if (isInvited && isInvited.expiresAt > new Date()) {
            return res.status(400).json({ message: "User already invited to this workspace" });
        }

        if (isInvited && isInvited.expiresAt < new Date()) {
            await WorkspaceInvite.deleteOne({ _id: isInvited._id });
        }

        const inviteToken = jwt.sign(
            {
                user: existingUser._id,
                workspaceId,
                role: role || "member",
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        await WorkspaceInvite.create({
            user: existingUser._id,
            workspaceId,
            token: inviteToken,
            role: role || "member",
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        });

        const invitationLink = `${process.env.FRONTEND_URL}/workspace-invite/${workspace._id}?tk=${inviteToken}`;

        const emailContent = `
            <p>You have been invited to join <strong>${workspace.name}</strong> workspace.</p>
            <p>Click here to join: <a href="${invitationLink}">${invitationLink}</a></p>
        `;

        await sendEmail(
            email,
            "You have been invited to join a workspace",
            emailContent
        );

        res.status(200).json({ message: "Invitation sent successfully!" });
    } catch (error) {
        console.error("Error in inviteUserToWorkspace controller", error);
        res.status(500).json({ message: "Internal server error!" });
    }
};


const acceptGenerateInvite = async (req, res) => {
    try {
        const { workspaceId } = req.params;

        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        const inviteInfo = await WorkspaceInvite.findOne({
            user: req.user._id,
            workspaceId,
        });

        if (!inviteInfo) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        if (inviteInfo.expiresAt < new Date()) {
            await WorkspaceInvite.deleteOne({ _id: inviteInfo._id });
            return res.status(400).json({ message: "Invitation has expired" });
        }

        const isMember = workspace.members.some(
            (member) => member.user.toString() === req.user._id.toString()
        );

        if (isMember) {
            return res.status(403).json({ message: "User already a member of this workspace" });
        }

        workspace.members.push({
            user: req.user._id,
            role: inviteInfo.role || "member",
            joinedAt: new Date(),
        });

        await workspace.save();

        await Promise.all([
            WorkspaceInvite.deleteOne({ _id: inviteInfo._id }),
            recordActivity(req.user._id, "joined_workspace", workspaceId, {
                description: `Joined ${workspace.name} workspace`,
            }),
        ]);

        res.status(200).json({ message: "Invitation accepted successfully!" });
    } catch (error) {
        console.error("Error in acceptGenerateInvite controller", error);
        res.status(500).json({ message: "Internal server error!" });
    }
};


const acceptInviteByToken = async (req, res) => {
    try {
        const { token } = req.body;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { user, workspaceId, role } = decoded;

        console.log(decoded)

        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ message: "Workspace not found" });
        }

        const inviteInfo = await WorkspaceInvite.findOne({
            user: user,
            workspaceId,
        });

        console.log(inviteInfo)

        if (!inviteInfo) {
            return res.status(404).json({ message: "Invitation not found" });
        }

        if (inviteInfo.expiresAt < new Date()) {
            await WorkspaceInvite.deleteOne({ _id: inviteInfo._id });
            return res.status(400).json({ message: "Invitation has expired" });
        }

        const isMember = workspace.members.some(
            (member) => member.user.toString() === user.toString()
        );

        if (isMember) {
            return res.status(403).json({ message: "User already a member of this workspace" });
        }

        workspace.members.push({
            user,
            role: role || "member",
            joinedAt: new Date(),
        });

        await workspace.save();

        await Promise.all([
            WorkspaceInvite.deleteOne({ _id: inviteInfo._id }),
            recordActivity(user, "joined_workspace", workspaceId, {
                description: `Joined ${workspace.name} workspace`,
            }),
        ]);

        res.status(200).json({ message: "Invitation accepted successfully!" });
    } catch (error) {
        console.error("Error in acceptInviteByToken controller", error);
        res.status(500).json({ message: "Internal server error!" });
    }
};

export {
    createWorkspace,
    getWorkSpaces,
    getWorkspaceDetails,
    getWorkspaceProjects,
    getWorkspacestats,
    inviteUserToWorkspace,
    acceptGenerateInvite,
    acceptInviteByToken
}