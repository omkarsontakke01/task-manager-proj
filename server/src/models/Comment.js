const db = require('../config/db');

const CommentModel = {
  async create({ content, task_id, user_id }) {
    const result = await db.query(
      `INSERT INTO comments (content, task_id, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [content, task_id, user_id]
    );
    return result.rows[0];
  },

  async findByTask(task_id) {
    const result = await db.query(
      `SELECT c.*, u.name AS user_name, u.avatar_url
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.task_id = $1
       ORDER BY c.created_at ASC`,
      [task_id]
    );
    return result.rows;
  },

  async delete(id) {
    await db.query('DELETE FROM comments WHERE id = $1', [id]);
  },
};

module.exports = CommentModel;
