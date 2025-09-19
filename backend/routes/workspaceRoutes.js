import { Router } from 'express'
import { z } from 'zod'
import { inviteMembersSchema, workspaceSchema } from '../libs/validate-schema.js';
import { validateRequest } from 'zod-express-middleware';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { acceptGenerateInvite, acceptInviteByToken, createWorkspace, getWorkspaceDetails, getWorkspaceProjects, getWorkSpaces, getWorkspacestats, inviteUserToWorkspace } from '../controllers/workspace.controller.js';

const router = Router();

router.post('/', authMiddleware, validateRequest({ body: workspaceSchema }), createWorkspace);

router.post('/accept-invite-token',
    authMiddleware,
    validateRequest(
        { body: z.object({ token: z.string() }) }
    ),
    acceptInviteByToken);

router.post('/:workspaceId/invite-member',
    authMiddleware,
    validateRequest
        (
            { params: z.object({ workspaceId: z.string() }) },
            { body: inviteMembersSchema }
        ),
    inviteUserToWorkspace
)

router.post('/:workspaceId/accept-generate-invite',
    authMiddleware,
    validateRequest({ params: z.object({ workspaceId: z.string() }) }),
    acceptGenerateInvite
)

router.get('/', authMiddleware, getWorkSpaces);

router.get('/:workspaceId', authMiddleware, getWorkspaceDetails);

router.get('/:workspaceId/projects', authMiddleware, getWorkspaceProjects);

router.get(
    '/:workspaceId/stats',
    authMiddleware,
    getWorkspacestats
)

export default router