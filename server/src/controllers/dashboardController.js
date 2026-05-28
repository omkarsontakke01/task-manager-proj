const TaskModel = require('../models/Task');
const ActivityModel = require('../models/Activity');

const dashboardController = {
  // GET /api/dashboard/stats
  async getStats(req, res, next) {
    try {
      const stats = await TaskModel.getStatsByUser(req.user.id);

      res.json({
        success: true,
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/dashboard/activity
  async getActivity(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 20;
      const activity = await ActivityModel.getRecent(req.user.id, limit);

      res.json({
        success: true,
        data: { activity },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = dashboardController;
