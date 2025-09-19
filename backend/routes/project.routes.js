import experss from 'express'
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateRequest } from 'zod-express-middleware'
import { projectSchema } from '../libs/validate-schema.js';
import { createProject, getProjectDetails, getProjectTasks } from '../controllers/project.controller.js';
import { z } from 'zod'

const router = experss.Router();

router.post('/:workspaceId/create-project', authMiddleware, validateRequest({ body: projectSchema }), createProject);

router.get(
    '/:projectId',
    authMiddleware,
    validateRequest({
        params: z.object({
            projectId: z.string()
        })
    }),
    getProjectDetails
);

router.get(
    '/:projectId/tasks',
    authMiddleware,
    validateRequest(
        { params: z.object({ projectId: z.string() }) }
    ),
    getProjectTasks
)

export default router;
