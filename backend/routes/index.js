import express from 'express'
import authRoutes from './auth.routes.js'
import projectRoutes from './project.routes.js'
import workspacesRoutes from './workspaceRoutes.js'
import taskRoutes from './task.routes.js'
import userRoutes from './user.routes.js'

const router = express.Router()

router.use('/auth', authRoutes);
router.use('/workspaces', workspacesRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/users', userRoutes)

export default router;