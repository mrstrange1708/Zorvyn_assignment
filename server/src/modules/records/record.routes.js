const { Router } = require('express');
const recordController = require('./record.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const { ROLES } = require('../../utils/constants');
const {
  createRecordSchema,
  updateRecordSchema,
  listRecordsQuerySchema,
} = require('./record.validator');

const router = Router();

router.use(authenticate);

// Analyst + Admin can read
router.get(
  '/',
  authorize(ROLES.ANALYST, ROLES.ADMIN),
  validate(listRecordsQuerySchema, 'query'),
  recordController.listRecords,
);
router.get('/:id', authorize(ROLES.ANALYST, ROLES.ADMIN), recordController.getRecordById);

// Only Admin can create/update/delete
router.post(
  '/',
  authorize(ROLES.ADMIN),
  validate(createRecordSchema),
  recordController.createRecord,
);
router.patch(
  '/:id',
  authorize(ROLES.ADMIN),
  validate(updateRecordSchema),
  recordController.updateRecord,
);
router.delete('/:id', authorize(ROLES.ADMIN), recordController.deleteRecord);

module.exports = router;
