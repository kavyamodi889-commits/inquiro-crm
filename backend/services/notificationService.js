'use strict';
const { pool } = require('../config/db');

/**
 * Clean and format phone number for WhatsApp API
 * Defaults 10-digit numbers to +91 (India)
 */
function normalizeWhatsAppPhone(phone) {
  if (!phone) return '';
  let digits = String(phone).replace(/\D/g, '');
  
  if (digits.length === 10) {
    digits = '91' + digits; // Default Indian country code
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = '91' + digits.substring(1);
  }
  return digits;
}

/**
 * Build professional WhatsApp message text
 */
function buildWhatsAppMessage({ ticketId, name, service, status = 'Pending Review' }) {
  return (
    `*Inquiro CRM - Inquiry Confirmation* 📋\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `*Ticket Code:* ${ticketId}\n` +
    `*Client:* ${name}\n` +
    `*Service:* ${service}\n` +
    `*Status:* 🟡 ${status}\n\n` +
    `Hello ${name},\n` +
    `We have successfully received your inquiry for *${service}*. Our team is reviewing your details and will get back to you shortly.\n\n` +
    `*Track your live status anytime:*\n` +
    `http://localhost:5173/\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `Thank you for choosing Inquiro!`
  );
}

/**
 * Build Email subject and body
 */
function buildEmailContent({ ticketId, name, service, status = 'Pending Review' }) {
  const subject = `[Inquiro] Inquiry Confirmation ${ticketId} - ${service}`;
  const message =
    `Hello ${name},\n\n` +
    `Thank you for reaching out to Inquiro.\n` +
    `We have successfully received your inquiry for "${service}".\n\n` +
    `Inquiry Details:\n` +
    `----------------------------------------\n` +
    `Reference Ticket: ${ticketId}\n` +
    `Service Requested: ${service}\n` +
    `Current Status: ${status}\n` +
    `----------------------------------------\n\n` +
    `Our team is currently reviewing your project requirements and will contact you via email or phone with next steps.\n\n` +
    `You can track the live status of your inquiry at any time using your Ticket ID (${ticketId}) and registered email on our website:\n` +
    `http://localhost:5173/\n\n` +
    `Best regards,\n` +
    `The Inquiro Team`;

  return { subject, message };
}

/**
 * Dispatch automated notifications (Email + WhatsApp) and persist to database
 */
async function dispatchAutomatedNotifications({ inquiryId, ticketId, name, email, phone, service }) {
  const notifications = {};

  // 1. Email notification setup
  const emailContent = buildEmailContent({ ticketId, name, service });
  const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(emailContent.subject)}&body=${encodeURIComponent(emailContent.message)}`;

  try {
    await pool.execute(
      `INSERT INTO inquiry_notifications 
        (inquiry_id, recipient_email, channel, type, subject, message, sent_at)
       VALUES (?, ?, 'email', 'submission_confirmation', ?, ?, NOW())`,
      [inquiryId, email, emailContent.subject, emailContent.message]
    );

    notifications.email = {
      channel: 'email',
      recipient: email,
      subject: emailContent.subject,
      message: emailContent.message,
      mailtoUrl,
      status: 'queued'
    };
  } catch (err) {
    console.error('[NotificationService] Email logging error:', err.message);
  }

  // 2. WhatsApp notification setup
  const cleanPhone = normalizeWhatsAppPhone(phone);
  if (cleanPhone) {
    const waText = buildWhatsAppMessage({ ticketId, name, service });
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waText)}`;
    const waSubject = `[Inquiro WhatsApp] Inquiry Confirmation ${ticketId}`;

    try {
      await pool.execute(
        `INSERT INTO inquiry_notifications 
          (inquiry_id, recipient_email, channel, type, subject, message, sent_at)
         VALUES (?, ?, 'whatsapp', 'whatsapp_alert', ?, ?, NOW())`,
        [inquiryId, phone || email, waSubject, waText]
      );

      notifications.whatsapp = {
        channel: 'whatsapp',
        phone: cleanPhone,
        displayPhone: phone,
        message: waText,
        url: whatsappUrl,
        status: 'ready'
      };
    } catch (err) {
      console.error('[NotificationService] WhatsApp logging error:', err.message);
    }
  }

  return notifications;
}

module.exports = {
  normalizeWhatsAppPhone,
  buildWhatsAppMessage,
  buildEmailContent,
  dispatchAutomatedNotifications
};
