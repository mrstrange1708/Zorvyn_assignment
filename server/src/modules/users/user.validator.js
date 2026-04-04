const { z } = require('zod');
const { ROLES, USER_STATUS } = require('../../utils/constants');

const updateUserSchema = z
  .object({
    name: z.string().min(2).max(100).optional(),
    role: z.enum([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]).optional(),
    status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listUsersQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number),
  role: z.enum([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]).optional(),
  status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE]).optional(),
  search: z.string().max(100).optional(),
});

module.exports = { updateUserSchema, listUsersQuerySchema };
