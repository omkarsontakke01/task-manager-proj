const ProjectModel = require('../models/Project');
const ActivityModel = require('../models/Activity');

const projectController = {
  // GET /api/projects
  async getAll(req, res, next) {
    try {
      const projects = await ProjectModel.findByOwner(req.user.id);

      res.json({
        success: true,
        data: { projects },
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/projects/:id
  async getById(req, res, next) {
    try {
      const project = await ProjectModel.findById(req.params.id);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
        });
      }

      res.json({
        success: true,
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/projects
  async create(req, res, next) {
    try {
      const { name, description, color } = req.body;
      const project = await ProjectModel.create({
        name,
        description,
        owner_id: req.user.id,
        color,
      });

      await ActivityModel.log({
        action: 'project_created',
        details: `Created project: ${name}`,
        user_id: req.user.id,
        project_id: project.id,
      });

      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/projects/:id
  async update(req, res, next) {
    try {
      const existing = await ProjectModel.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
        });
      }

      const allowedFields = ['name', 'description', 'status', 'color'];
      const updates = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      const project = await ProjectModel.update(req.params.id, updates);

      await ActivityModel.log({
        action: 'project_updated',
        details: `Updated project: ${project.name}`,
        user_id: req.user.id,
        project_id: project.id,
      });

      res.json({
        success: true,
        message: 'Project updated successfully',
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/projects/:id
  async delete(req, res, next) {
    try {
      const project = await ProjectModel.findById(req.params.id);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
        });
      }

      await ActivityModel.log({
        action: 'project_deleted',
        details: `Deleted project: ${project.name}`,
        user_id: req.user.id,
        project_id: project.id,
      });

      await ProjectModel.delete(req.params.id);

      res.json({
        success: true,
        message: 'Project deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = projectController;
