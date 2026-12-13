const { pool } = require('../config/db');

/**
 * Admin: Get Real-Time Dashboard Statistics & Chart Aggregations
 */
async function getStats(req, res, next) {
  try {
    // 1. Overall status counts
    const [statsRows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(status = 'Pending'), 0) AS pending,
        COALESCE(SUM(status = 'In Progress'), 0) AS in_progress,
        COALESCE(SUM(status = 'Completed'), 0) AS completed
      FROM inquiries
    `);

    // 2. Status distribution for visual pie/bar charts
    const [statusDistribution] = await pool.query(`
      SELECT 
        status, 
        COUNT(*) AS count 
      FROM inquiries 
      GROUP BY status
    `);

    // 3. Service category breakdown
    const [serviceBreakdown] = await pool.query(`
      SELECT 
        service, 
        COUNT(*) AS count 
      FROM inquiries 
      GROUP BY service 
      ORDER BY count DESC
    `);

    const stats = {
      total: parseInt(statsRows[0].total, 10),
      pending: parseInt(statsRows[0].pending, 10),
      in_progress: parseInt(statsRows[0].in_progress, 10),
      completed: parseInt(statsRows[0].completed, 10)
    };

    return res.status(200).json({
      success: true,
      data: {
        stats,
        statusDistribution: statusDistribution.map(item => ({
          status: item.status,
          count: parseInt(item.count, 10)
        })),
        serviceBreakdown: serviceBreakdown.map(item => ({
          service: item.service,
          count: parseInt(item.count, 10)
        }))
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin: Get Recent Inquiries
 */
async function getRecentInquiries(req, res, next) {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 5));

    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, service, message, status, created_at
       FROM inquiries
       ORDER BY created_at DESC
       LIMIT ${limit}`
    );

    const inquiries = rows.map(inq => ({
      ...inq,
      ticket_id: `#INQ-${String(inq.id).padStart(4, '0')}`,
      message_preview: inq.message.length > 90 ? inq.message.substring(0, 90) + '...' : inq.message
    }));

    return res.status(200).json({
      success: true,
      data: {
        inquiries
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStats,
  getRecentInquiries
};
