const { z } = require('zod');
const { RECORD_TYPE } = require('../../utils/constants');

const createRecordSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be positive')
    .max(999999999999.99, 'Amount exceeds maximum'),
  type: z.enum([RECORD_TYPE.INCOME, RECORD_TYPE.EXPENSE]),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(50, 'Category must not exceed 50 characters'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional()
    .nullable(),
});

const updateRecordSchema = z
  .object({
    amount: z.number().positive().max(999999999999.99).optional(),
    type: z.enum([RECORD_TYPE.INCOME, RECORD_TYPE.EXPENSE]).optional(),
    category: z.string().min(1).max(50).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    description: z.string().max(500).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const listRecordsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number),
  type: z.enum([RECORD_TYPE.INCOME, RECORD_TYPE.EXPENSE]).optional(),
  category: z.string().max(50).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  search: z.string().max(100).optional(),
  sortBy: z.enum(['date', 'amount', 'createdAt', 'category']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

module.exports = { createRecordSchema, updateRecordSchema, listRecordsQuerySchema };
