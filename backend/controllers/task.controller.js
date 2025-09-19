import { recordActivity } from "../libs/index.js";
import { Activity } from "../models/activity.schema.js";
import { Comment } from "../models/comment.schema.js";
import { Project } from "../models/project.schema.js";
import { Task } from "../models/task.schema.js";
import { Workspace } from "../models/workspace.schema.js";

const createTask = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { title, description, status, priority, dueDate, assignees } = req.body;

        console.log(priority)

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            })
        }

        const workspace = await Workspace.findById(project.workspace);

        if (!workspace) {
            return res.status(404).json({
                message: "Workspace not found"
            })
        };

        const isMember = workspace.members.some(
            (member) => member.user.toString() === req.user._id.toString()
        )

        if (!isMember) {
            return res.status(404).json({
                message: "You are not a member of this workspace"
            })
        };

        const newtask = await Task.create({
            title,
            description,
            status,
            dueDate,
            priority,
            assignees,
            project: projectId,
            createdBy: req.user._id
        })

        project.tasks.push(newtask._id);
        await project.save();

        res.status(201).json(newtask);

    } catch (error) {
        console.log("Error in createTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

const addSubTasks = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { title } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        }

        const project = await Project.findById(task.project)

        if (!project) {
            return res.status(400).json({
                message: "Project not found"
            })
        }
        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const newSubTask = {
            title,
            completed: false
        };

        task.subTasks.push(newSubTask);
        await task.save();

        await recordActivity(req.user._id, "created_subtask", "SubTask", taskId, {
            description: `Created subtask ${title}`
        })

        res.status(201).json(newSubTask)

    } catch (error) {
        console.log("Error in addTaskController controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

const updateSubTask = async (req, res) => {
    try {
        const { taskId, subTaskId } = req.params;
        const { completed } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        }

        const subTask = task.subTasks.find((subTask) => subTask._id.toString() === subTaskId);

        if (!subTask) {
            return res.status(404).json({
                message: "Subtask not found"
            })
        }

        subTask.completed = completed;
        await task.save();

        await recordActivity(req.user._id, "updated_subtask", "SubTask", taskId, {
            description: `Updated subtask ${subTask._id}`
        })


    } catch (error) {
        console.log("Error in UpdateTaskController controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const getTaskById = async (req, res) => {
    try {
        const { taskId } = req.params;

        if (!taskId) {
            return res.status(400).json({ message: "Task id is required" })
        }

        const task = await Task.findById(taskId)
            .populate("assignees", "name profilePicture")
            .populate("watchers", "name profilePicture")


        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project).populate(
            "members.user",
            "name profilePicture"
        )

        res.status(200).json({ task, project });

    } catch (error) {
        console.log("Error in createTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateTaskTitle = async (req, res) => {

    try {
        const { taskId } = req.params;
        const { title } = req.body;

        console.log('req.body', req.body)

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const oldTitle = task.title;

        task.title = title;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `Updated task title from ${oldTitle} to ${title}`
        })

        res.status(200).json(task);

    } catch (error) {
        console.log("Error in createTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateTaskDescription = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { description } = req.body;

        const task = await Task.findByIdAndUpdate(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const oldDescription = task.description.substring(0, 50) + (task.description.length > 50 ? "..." : "");
        const newDescription = description.substring(0, 50) + (description.length > 50 ? "..." : "");

        task.description = description;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `Updated task description from ${oldDescription} to ${newDescription}`
        })

        res.status(200).json(task);

    } catch (error) {
        console.log("Error in createTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateTaskStatus = async (req, res) => {

    try {
        const { taskId } = req.params;
        const { status } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const oldStatus = task.status;

        task.status = status;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `Updated task status from ${oldStatus} to ${status}`
        })

        res.status(200).json(task);

    } catch (error) {
        console.log("Error in createTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateTaskAssignees = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { assignees } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const oldAssignees = task.assignees;

        task.assignees = assignees;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `Updated task assignees from ${oldAssignees.length} to ${assignees.length}`
        })

        res.status(200).json(task);
    } catch (error) {
        console.log("Error in update assignees controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const updateTaskPriority = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { priority } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const oldPriority = task.priority;

        task.priority = priority;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `Updated task priority from ${oldPriority} to ${priority}`
        })

        res.status(200).json(task);
    } catch (error) {
        console.log("Error in update priority controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const getActivityByResourceId = async (req, res) => {
    try {
        const { resourceId } = req.params;

        const activity = await Activity.find({ resourceId })
            .populate("user", "name profilePicture")
            .sort({ createdAt: -1 });

        res.status(200).json(activity);

    } catch (error) {
        console.log("Error in getActivityByResourceId controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const getCommentByTaskId = async (req, res) => {
    try {
        const { taskId } = req.params;

        const comments = await Comment.find({ task: taskId })
            .populate("author", "name profilePicture")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);

    } catch (error) {
        console.log("Error in getCommentByTaskId controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const addComment = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { text } = req.body;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            })
        };

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const newComment = await Comment.create({
            text,
            task: taskId,
            author: req.user._id
        });

        task.comments.push(newComment._id);
        await task.save();

        await recordActivity(req.user._id, "added_comment", "Comment", taskId, {
            description: `Comment added ${text.substring(0, 50) + (text.length > 50 ? "..." : '')
                }`
        })

        res.status(201).json(newComment);

    } catch (error) {
        console.log("Error in addComment controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const watchTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            })
        };

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const isWatching = task.watchers.includes(req.user._id);

        if (!isWatching) {
            task.watchers.push(req.user._id)
        } else {
            task.watchers = task.watchers.filter(
                (watcher) => watcher.toString() !== req.user._id.toString()
            )
        }

        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `${isWatching ? "Stopped watching" : "Started watching"}: ${task.title}`
        });

        res.status(200).json(task);

    } catch (error) {
        console.log("Error in watchTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const archievedTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            })
        };

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            })
        };

        const isMember = project.members.some(
            (member) => member.user._id.toString() === req.user._id.toString()
        );

        if (!isMember) {
            return res.status(403).json({
                message: "You are not a member of this project."
            })
        };

        const isArchieved = task.isArchieved;

        task.isArchieved = !isArchieved;
        await task.save();

        await recordActivity(req.user._id, "updated_task", "Task", taskId, {
            description: `${isArchieved ? "unahieved" : "achieved"} task: ${task.title}`
        })

        res.status(200).json(task);

    } catch (error) {
        console.log("Error in archievedTask controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignees: { $in: [req.user._id] } })
            .populate("project", "title workspace")
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);

    } catch (error) {
        console.log("Error in getMyTasks controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

export {
    createTask,
    getTaskById,
    updateTaskTitle,
    updateTaskDescription,
    updateTaskStatus,
    updateTaskAssignees,
    updateTaskPriority,
    addSubTasks,
    updateSubTask,
    getActivityByResourceId,
    getCommentByTaskId,
    addComment,
    watchTask,
    archievedTask,
    getMyTasks
}