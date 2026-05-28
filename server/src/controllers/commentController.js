const CommentModel = require('../models/Comment');
const ActivityModel = require('../models/Activity');

const commentController = {
  // GET /api/tasks/:id/comments
  async getByTask(req, res, next) {
    try {
      const comments = await CommentModel.findByTask(req.params.id);

      res.json({
        success: true,
        data: { comments },
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/tasks/:id/comments
  async create(req, res, next) {
    try {
      const { content } = req.body;
      const comment = await CommentModel.create({
        content,
        task_id: req.params.id,
        user_id: req.user.id,
      });

      await ActivityModel.log({
        action: 'comment_added',
        details: `Added comment on task`,
        user_id: req.user.id,
        task_id: req.params.id,
      });

      res.status(201).json({
        success: true,
        message: 'Comment added',
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = commentController;
