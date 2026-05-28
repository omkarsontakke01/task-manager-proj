const db = require('../config/db');

const ProjectModel = {
  async create({ name, description, owner_id, color }) {
    const result = await db.query(
      `INSERT INTO projects (name, description, owner_id, color)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, description, owner_id, color || '#6366f1']
    );
    return result.rows[0];
  },

  async findByOwner(owner_id) {
    const result = await db.query(
      `SELECT p.*, 
              COUNT(t.id) AS task_count,
              COUNT(CASE WHEN t.status = 'completed' THEN 1 END) AS completed_count
       FROM projects p
       LEFT JOIN tasks t ON t.project_id = p.id
       WHERE p.owner_id = $1
       GROUP BY p.id
       ORDER BY p.created_at DESC`,
      [owner_id]
    );
    return result.rows;
  },

  async findById(id) {
    const result = await db.query('SELECT * FROM projects WHERE id = $1', [id]);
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
      `UPDATE projects SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async delete(id) {
    await db.query('DELETE FROM projects WHERE id = $1', [id]);
  },
};

module.exports = ProjectModel;
