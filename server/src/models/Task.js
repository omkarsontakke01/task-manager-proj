const db = require('../config/db');

const TaskModel = {
  async create({ title, description, status, priority, due_date, project_id, assignee_id, created_by }) {
    const result = await db.query(
      `INSERT INTO tasks (title, description, status, priority, due_date, project_id, assignee_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, description, status || 'todo', priority || 'medium', due_date, project_id, assignee_id, created_by]
    );
    return result.rows[0];
  },

  async findAll({ user_id, status, priority, project_id, search, page = 1, limit = 20 }) {
    let query = `
      SELECT t.*, 
             u.name AS assignee_name,
             p.name AS project_name,
             p.color AS project_color
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE t.created_by = $1
    `;
    const params = [user_id];
    let idx = 2;

    if (status) {
      query += ` AND t.status = $${idx}`;
      params.push(status);
      idx++;
    }

    if (priority) {
      query += ` AND t.priority = $${idx}`;
      params.push(priority);
      idx++;
    }

    if (project_id) {
      query += ` AND t.project_id = $${idx}`;
      params.push(project_id);
      idx++;
    }

    if (search) {
      query += ` AND (t.title ILIKE $${idx} OR t.description ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    // Get total count
    let countQuery = `SELECT COUNT(*) FROM tasks t LEFT JOIN users u ON t.assignee_id = u.id LEFT JOIN projects p ON t.project_id = p.id WHERE t.created_by = $1`;
    const countParams = [user_id];
    let cIdx = 2;
    if (status) { countQuery += ` AND t.status = $${cIdx}`; countParams.push(status); cIdx++; }
    if (priority) { countQuery += ` AND t.priority = $${cIdx}`; countParams.push(priority); cIdx++; }
    if (project_id) { countQuery += ` AND t.project_id = $${cIdx}`; countParams.push(project_id); cIdx++; }
    if (search) { countQuery += ` AND (t.title ILIKE $${cIdx} OR t.description ILIKE $${cIdx})`; countParams.push(`%${search}%`); cIdx++; }
    const countResult = await db.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count, 10);

    // Apply pagination
    const offset = (page - 1) * limit;
    query += ` ORDER BY t.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    return {
      tasks: result.rows,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async findById(id) {
    const result = await db.query(
      `SELECT t.*, 
              u.name AS assignee_name,
              p.name AS project_name,
              p.color AS project_color,
              creator.name AS creator_name
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN users creator ON t.created_by = creator.id
       WHERE t.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async update(id, fields) {
    const sets = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(fields)) {
      sets.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }

    sets.push(`updated_at = NOW()`);
    values.push(id);

    const result = await db.query(
      `UPDATE tasks SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async delete(id) {
    await db.query('DELETE FROM tasks WHERE id = $1', [id]);
  },

  async getStatsByUser(user_id) {
    const result = await db.query(
      `SELECT 
        COUNT(*) AS total,
        COUNT(CASE WHEN status = 'todo' THEN 1 END) AS todo,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) AS in_progress,
        COUNT(CASE WHEN status = 'review' THEN 1 END) AS review,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed,
        COUNT(CASE WHEN priority = 'urgent' THEN 1 END) AS urgent,
        COUNT(CASE WHEN priority = 'high' THEN 1 END) AS high_priority,
        COUNT(CASE WHEN due_date < CURRENT_DATE AND status != 'completed' THEN 1 END) AS overdue
       FROM tasks
       WHERE created_by = $1`,
      [user_id]
    );
    return result.rows[0];
  },
};

module.exports = TaskModel;
