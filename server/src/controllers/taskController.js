const TaskModel = require('../models/Task');
const ActivityModel = require('../models/Activity');

const taskController = {
  // GET /api/tasks
  async getAll(req, res, next) {
    try {
      const { status, priority, project_id, search, page, limit } = req.query;
      const result = await TaskModel.findAll({
        user_id: req.user.id,
        status,
        priority,
        project_id,
        search,
        page,
        limit,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/tasks/:id
  async getById(req, res, next) {
    try {
      const task = await TaskModel.findById(req.params.id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      res.json({
        success: true,
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/tasks
  async create(req, res, next) {
    try {
      const { title, description, status, priority, due_date, project_id, assignee_id } = req.body;

      const task = await TaskModel.create({
        title,
        description,
        status,
        priority,
        due_date,
        project_id,
        assignee_id: assignee_id || req.user.id,
        created_by: req.user.id,
      });

      await ActivityModel.log({
        action: 'task_created',
        details: `Created task: ${title}`,
        user_id: req.user.id,
        task_id: task.id,
        project_id,
      });

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/tasks/:id
  async update(req, res, next) {
    try {
      const existing = await TaskModel.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      const allowedFields = ['title', 'description', 'status', 'priority', 'due_date', 'project_id', 'assignee_id', 'ai_summary'];
      const updates = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      const task = await TaskModel.update(req.params.id, updates);

      // Log status changes
      if (updates.status && updates.status !== existing.status) {
        await ActivityModel.log({
          action: 'task_status_changed',
          details: `Changed status from ${existing.status} to ${updates.status}: ${existing.title}`,
          user_id: req.user.id,
          task_id: task.id,
          project_id: task.project_id,
        });
      } else {
        await ActivityModel.log({
          action: 'task_updated',
          details: `Updated task: ${task.title}`,
          user_id: req.user.id,
          task_id: task.id,
          project_id: task.project_id,
        });
      }

      res.json({
        success: true,
        message: 'Task updated successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/tasks/:id
  async delete(req, res, next) {
    try {
      const task = await TaskModel.findById(req.params.id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      await ActivityModel.log({
        action: 'task_deleted',
        details: `Deleted task: ${task.title}`,
        user_id: req.user.id,
        task_id: task.id,
        project_id: task.project_id,
      });

      await TaskModel.delete(req.params.id);

      res.json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/tasks/:id/ai-summary
  async generateAiSummary(req, res, next) {
    try {
      const task = await TaskModel.findById(req.params.id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found',
        });
      }

      // AI-generated summary (simulated — replace with real AI API call)
      const priorityLabel = { urgent: 'critically urgent', high: 'high-priority', medium: 'standard', low: 'low-priority' };
      const statusLabel = { todo: 'not yet started', in_progress: 'currently in progress', review: 'under review', completed: 'completed' };
      
      const aiSummary = `📋 This ${priorityLabel[task.priority] || 'standard'} task "${task.title}" is ${statusLabel[task.status] || task.status}. ${task.description ? `Key details: ${task.description.substring(0, 150)}${task.description.length > 150 ? '...' : ''}` : 'No additional description provided.'} ${task.due_date ? `⏰ Due by ${new Date(task.due_date).toLocaleDateString()}.` : ''} ${task.priority === 'urgent' || task.priority === 'high' ? '⚠️ Requires immediate attention.' : ''}`;

      await TaskModel.update(req.params.id, { ai_summary: aiSummary });

      await ActivityModel.log({
        action: 'ai_summary_generated',
        details: `Generated AI summary for: ${task.title}`,
        user_id: req.user.id,
        task_id: task.id,
      });

      res.json({
        success: true,
        message: 'AI summary generated',
        data: { ai_summary: aiSummary },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = taskController;
