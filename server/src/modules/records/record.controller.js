const recordService = require('./record.service');
const ApiResponse = require('../../utils/ApiResponse');

class RecordController {
  async createRecord(req, res, next) {
    try {
      const record = await recordService.createRecord(req.body, req.user.id);
      ApiResponse.created(res, record, 'Financial record created successfully');
    } catch (error) {
      next(error);
    }
  }

  async listRecords(req, res, next) {
    try {
      const { records, meta } = await recordService.listRecords(req.query);
      ApiResponse.paginated(res, records, meta, 'Records retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRecordById(req, res, next) {
    try {
      const record = await recordService.getRecordById(req.params.id);
      ApiResponse.success(res, record, 'Record retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateRecord(req, res, next) {
    try {
      const record = await recordService.updateRecord(req.params.id, req.body);
      ApiResponse.success(res, record, 'Record updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteRecord(req, res, next) {
    try {
      await recordService.deleteRecord(req.params.id);
      ApiResponse.success(res, null, 'Record deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RecordController();
