const db = require('../config/db');

const ActivityModel = {
  async log({ action, details, user_id, task_id, project_id }) {
    const result = await db.query(
      `INSERT INTO activity_logs (action, details, user_id, task_id, project_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [action, details, user_id, task_id || null, project_id || null]
    );
    return result.rows[0];
  },

  async getRecent(user_id, limit = 20) {
    const result = await db.query(
      `SELECT al.*, 
              u.name AS user_name,
              t.title AS task_title
       FROM activity_logs al
       JOIN users u ON al.user_id = u.id
       LEFT JOIN tasks t ON al.task_id = t.id
       WHERE al.user_id = $1
       ORDER BY al.created_at DESC
       LIMIT $2`,
      [user_id, limit]
    );
    return result.rows;
  },
};

module.exports = ActivityModel;
