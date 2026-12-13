'use strict';
const { pool } = require('../config/db');
const { dispatchAutomatedNotifications } = require('../services/notificationService');

/* ───────────────────────────────────────────────
   Internal helpers
   ─────────────────────────────────────────────── */

/** Compute live dashboard aggregate counts */
async function fetchCurrentStats() {
  const [rows] = await pool.query(`
    SELECT
      COUNT(*) AS total,
      COALESCE(SUM(status = 'Pending'),     0) AS pending,
      COALESCE(SUM(status = 'In Progress'), 0) AS in_progress,
      COALESCE(SUM(status = 'Completed'),   0) AS completed
    FROM inquiries
  `);
  return {
    total:       parseInt(rows[0].total,       10),
    pending:     parseInt(rows[0].pending,     10),
    in_progress: parseInt(rows[0].in_progress, 10),
    completed:   parseInt(rows[0].completed,   10)
  };
}

/**
 * Insert an automated notification message into inquiry_notifications.
 * This simulates an email dispatch (logged to DB and surfaced in the
 * customer-facing tracker instead of a live SMTP call).
 */
async function sendNotification({ inquiryId, recipientEmail, type, subject, message }) {
  try {
    await pool.execute(
      `INSERT INTO inquiry_notifications
         (inquiry_id, recipient_email, type, subject, message)
       VALUES (?, ?, ?, ?, ?)`,
      [inquiryId, recipientEmail, type, subject, message]
    );
  } catch (err) {
    // Non-fatal – log but do not crash the main request
    console.error('[Notification] Failed to insert notification:', err.message);
  }
}

/** Build a customer-friendly submission-confirmation message */
function buildConfirmationNotification(inq) {
  const { id, name, email, service } = inq;
  const ticketId = `#INQ-${String(id).padStart(4, '0')}`;
  return {
    inquiryId:       id,
    recipientEmail:  email,
    type:            'submission_confirmation',
    subject:         `[Inquiro] Inquiry Confirmation ${ticketId}`,
    message:
      `Hello ${name},\n\n` +
      `We have successfully received your inquiry for "${service}".\n` +
      `Your reference ticket is ${ticketId}.\n\n` +
      `Our team is reviewing your requirements and will follow up with you shortly. ` +
      `You can track the real-time status of your inquiry at any time using your Ticket ID and registered email address.\n\n` +
      `Thank you for choosing Inquiro.\n\n` +
      `— The Inquiro Team`
  };
}

/** Build a status-update notification message */
function buildStatusUpdateNotification(inq, newStatus) {
  const { id, name, email, service } = inq;
  const ticketId = `#INQ-${String(id).padStart(4, '0')}`;

  const statusMessages = {
    'In Progress':
      `Great news! Your inquiry is now actively being worked on by our team. ` +
      `We will reach out as soon as we have an update or require additional information from you.`,
    'Completed':
      `We are pleased to inform you that your inquiry has been fully resolved. ` +
      `Thank you for choosing Inquiro — we hope to serve you again soon!`,
    'Pending':
      `Your inquiry has been placed back in the review queue. ` +
      `Our team will process it shortly.`
  };

  const bodyNote = statusMessages[newStatus] ||
    `Your inquiry status has been updated. Our team will be in touch.`;

  return {
    inquiryId:      id,
    recipientEmail: email,
    type:           'status_update',
    subject:        `[Inquiro] Status Update: ${ticketId} is now "${newStatus}"`,
    message:
      `Hello ${name},\n\n` +
      `The status of your inquiry ${ticketId} for "${service}" has been updated to:\n\n` +
      `  ► ${newStatus}\n\n` +
      `${bodyNote}\n\n` +
      `You can track your inquiry anytime on our website.\n\n` +
      `— The Inquiro Team`
  };
}

/* ───────────────────────────────────────────────
   PUBLIC endpoints
   ─────────────────────────────────────────────── */

/**
 * POST /api/inquiries
 * Public: Submit a new client inquiry
 */
async function submitInquiry(req, res, next) {
  try {
    const { name, email, phone, service, message } = req.body;

    // Guard: prevent accidental duplicate submissions (same email within 60 s)
    const [recent] = await pool.execute(
      `SELECT id FROM inquiries
       WHERE email = ? AND created_at > NOW() - INTERVAL 60 SECOND
       LIMIT 1`,
      [email]
    );
    if (recent.length > 0) {
      return res.status(429).json({
        success: false,
        message:
          'A similar inquiry was recently submitted. Please wait a minute before submitting again.',
        code: 'DUPLICATE_SUBMISSION'
      });
    }

    // Insert inquiry
    const [result] = await pool.execute(
      `INSERT INTO inquiries (name, email, phone, service, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'Pending', NOW())`,
      [name, email, phone, service, message]
    );

    const insertedId = result.insertId;
    const ticketId   = `#INQ-${String(insertedId).padStart(4, '0')}`;

    // 🔔 Auto-dispatch submission confirmation & WhatsApp notification
    const dispatched = await dispatchAutomatedNotifications({
      inquiryId: insertedId,
      ticketId,
      name,
      email,
      phone,
      service
    });

    return res.status(201).json({
      success: true,
      message:
        'Thank you! Your inquiry has been submitted successfully. ' +
        'Confirmation has been automatically generated for WhatsApp and Email.',
      data: {
        id:         insertedId,
        ticket_id:  ticketId,
        name,
        email,
        phone,
        service,
        status:     'Pending',
        created_at: new Date().toISOString(),
        notifications: dispatched
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/inquiries/track
 * Public: Customer self-service status tracker
 * Body: { ticketId: "#INQ-0022" | "22", email: "..." }
 */
async function trackInquiry(req, res, next) {
  try {
    const { ticketId, email } = req.body;

    if (!ticketId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Both Ticket ID and email address are required.',
        code:    'VALIDATION_ERROR'
      });
    }

    // Parse numeric ID — accepts all these formats:
    //  "#INQ-0022"  "INQ-0022"  "INQ0022"  "#INQ0022"  "0022"  "22"
    const cleaned   = String(ticketId).trim().toUpperCase();
    // Strip prefix variations then grab digits
    const stripped  = cleaned.replace(/^#?\s*INQ[-\s]?/i, '');
    const numericId = parseInt(stripped, 10) || parseInt(cleaned.replace(/\D/g, ''), 10);

    if (!numericId || numericId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Ticket ID format. Use #INQ-XXXX or the numeric ID.',
        code:    'INVALID_TICKET'
      });
    }

    // Fetch inquiry – match on ID AND email (privacy guard)
    const [inquiryRows] = await pool.execute(
      `SELECT id, name, email, phone, service, message, status, created_at, updated_at
       FROM inquiries
       WHERE id = ? AND LOWER(email) = LOWER(?)
       LIMIT 1`,
      [numericId, email.trim()]
    );

    if (inquiryRows.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          'No inquiry found matching that Ticket ID and email address. ' +
          'Please double-check and try again.',
        code: 'NOT_FOUND'
      });
    }

    const inquiry    = inquiryRows[0];
    inquiry.ticket_id = `#INQ-${String(inquiry.id).padStart(4, '0')}`;

    // Fetch all notification history for this inquiry (Email + WhatsApp)
    const [notifications] = await pool.execute(
      `SELECT id, channel, type, subject, message, sent_at
       FROM inquiry_notifications
       WHERE inquiry_id = ?
       ORDER BY sent_at ASC`,
      [inquiry.id]
    );

    return res.status(200).json({
      success: true,
      data: { inquiry, notifications }
    });
  } catch (error) {
    next(error);
  }
}

/* ───────────────────────────────────────────────
   ADMIN endpoints
   ─────────────────────────────────────────────── */

/**
 * GET /api/inquiries
 * Admin: Paginated inquiry list with search, filter, sort
 */
async function getInquiries(req, res, next) {
  try {
    const { q, status, service, sort = 'latest', page = 1, limit = 10 } = req.query;

    const pageNum  = Math.max(1, parseInt(page,  10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const offset   = (pageNum - 1) * limitNum;

    const whereClauses = [];
    const queryParams  = [];

    if (q && q.trim()) {
      whereClauses.push('(name LIKE ? OR email LIKE ?)');
      const sp = `%${q.trim()}%`;
      queryParams.push(sp, sp);
    }
    if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
      whereClauses.push('status = ?');
      queryParams.push(status);
    }
    if (service && service.trim()) {
      whereClauses.push('service = ?');
      queryParams.push(service.trim());
    }

    const whereSql    = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const sortColumn  = sort === 'oldest' ? 'created_at ASC' : 'created_at DESC';

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) AS total FROM inquiries ${whereSql}`,
      queryParams
    );
    const totalRecords = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, service, message, status, created_at, updated_at
       FROM inquiries ${whereSql}
       ORDER BY ${sortColumn}
       LIMIT ${limitNum} OFFSET ${offset}`,
      queryParams
    );

    const inquiries  = rows.map(inq => ({
      ...inq,
      ticket_id:       `#INQ-${String(inq.id).padStart(4, '0')}`,
      message_preview: inq.message.length > 110
        ? inq.message.substring(0, 110) + '...'
        : inq.message
    }));

    const totalPages = Math.ceil(totalRecords / limitNum) || 1;

    return res.status(200).json({
      success: true,
      data: {
        inquiries,
        pagination: {
          total:      totalRecords,
          page:       pageNum,
          limit:      limitNum,
          totalPages,
          hasNext:    pageNum < totalPages,
          hasPrev:    pageNum > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/inquiries/:id
 * Admin: Single inquiry detail
 */
async function getInquiryById(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);

    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, service, message, status, created_at, updated_at
       FROM inquiries WHERE id = ? LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found or may have been deleted.',
        code:    'NOT_FOUND'
      });
    }

    const inquiry    = rows[0];
    inquiry.ticket_id = `#INQ-${String(inquiry.id).padStart(4, '0')}`;

    return res.status(200).json({ success: true, data: { inquiry } });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/inquiries/:id/status
 * Admin: Update inquiry status + auto-dispatch notification
 */
async function updateInquiryStatus(req, res, next) {
  try {
    const id        = parseInt(req.params.id, 10);
    const { status } = req.body;

    const [existing] = await pool.execute(
      `SELECT id, name, email, service, status FROM inquiries WHERE id = ? LIMIT 1`,
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found.',
        code:    'NOT_FOUND'
      });
    }

    const oldStatus = existing[0].status;

    await pool.execute(
      'UPDATE inquiries SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, id]
    );

    // 🔔 Auto-dispatch status-change notification (only when status actually changed)
    if (status !== oldStatus) {
      await sendNotification(
        buildStatusUpdateNotification(existing[0], status)
      );
    }

    const [updatedRows] = await pool.execute(
      `SELECT id, name, email, phone, service, message, status, created_at, updated_at
       FROM inquiries WHERE id = ? LIMIT 1`,
      [id]
    );

    const updatedInquiry    = updatedRows[0];
    updatedInquiry.ticket_id = `#INQ-${String(updatedInquiry.id).padStart(4, '0')}`;

    const stats = await fetchCurrentStats();

    return res.status(200).json({
      success: true,
      message: `Status updated from "${oldStatus}" to "${status}".`,
      data:    { inquiry: updatedInquiry, stats }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/inquiries/:id
 * Admin: Permanently remove an inquiry (cascades to notifications)
 */
async function deleteInquiry(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);

    const [existing] = await pool.execute(
      'SELECT id, name, email FROM inquiries WHERE id = ? LIMIT 1',
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found or has already been deleted.',
        code:    'NOT_FOUND'
      });
    }

    await pool.execute('DELETE FROM inquiries WHERE id = ?', [id]);

    const stats = await fetchCurrentStats();

    return res.status(200).json({
      success: true,
      message: `Inquiry #INQ-${String(id).padStart(4, '0')} has been permanently deleted.`,
      data:    { deletedId: id, stats }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  submitInquiry,
  trackInquiry,
  getInquiries,
  getInquiryById,
  updateInquiryStatus,
  deleteInquiry
};
