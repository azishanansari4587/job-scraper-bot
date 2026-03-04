const nodemailer = require('nodemailer');
const config = require('../config/env');

/**
 * Email Notifier — Sends daily digest of new jobs via Nodemailer.
 */
class EmailNotifier {
  constructor() {
    this.transporter = null;
    this.enabled = !!(config.email.user && config.email.pass && config.email.to);
  }

  initialize() {
    if (!this.enabled) {
      console.log('📧 Email notifications disabled (no SMTP credentials in .env)');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });

    console.log('📧 Email notifier initialized');
  }

  /**
   * Send daily digest email with new jobs.
   * @param {Array} jobs - Array of Job model instances
   */
  async sendDailyDigest(jobs) {
    if (!this.enabled || !this.transporter) {
      console.log('📧 Email skipped (not configured)');
      return;
    }

    if (!jobs || jobs.length === 0) {
      console.log('📧 No new jobs to email');
      return;
    }

    const html = this.buildEmailHTML(jobs);

    try {
      await this.transporter.sendMail({
        from: `"Job Scraper Bot 🤖" <${config.email.user}>`,
        to: config.email.to,
        subject: `🔔 ${jobs.length} New Jobs Found — ${new Date().toLocaleDateString('en-IN')}`,
        html,
      });
      console.log(`📧 Daily digest sent to ${config.email.to} (${jobs.length} jobs)`);
    } catch (error) {
      console.error('📧 Email send error:', error.message);
    }
  }

  /**
   * Send a scheduled scrape digest to a specific user email.
   * @param {string} toEmail - The recipient email
   * @param {Array} jobs - Array of Job model instances
   * @param {string} keyword - The keyword that was scraped
   */
  async sendToUser(toEmail, jobs, keyword) {
    if (!this.transporter) {
      // Initialize on-the-fly if not already done
      if (config.email.user && config.email.pass) {
        this.transporter = nodemailer.createTransport({
          host: config.email.host,
          port: config.email.port,
          secure: config.email.port === 465,
          auth: { user: config.email.user, pass: config.email.pass },
        });
      } else {
        console.log('📧 Cannot send to user — no SMTP credentials');
        return;
      }
    }

    if (!jobs || jobs.length === 0) {
      console.log(`📧 No new jobs for "${keyword}" to email to ${toEmail}`);
      return;
    }

    const html = this.buildEmailHTML(jobs);

    try {
      await this.transporter.sendMail({
        from: `"ScrapeMind AI ⚡" <${config.email.user}>`,
        to: toEmail,
        subject: `⚡ ${jobs.length} New "${keyword}" Jobs — ${new Date().toLocaleDateString('en-IN')}`,
        html,
      });
      console.log(`📧 Scheduled digest sent to ${toEmail} (${jobs.length} "${keyword}" jobs)`);
    } catch (error) {
      console.error(`📧 Email to ${toEmail} failed:`, error.message);
    }
  }

  buildEmailHTML(jobs) {
    const platformGroups = {};
    jobs.forEach((job) => {
      const p = job.platform || 'Other';
      if (!platformGroups[p]) platformGroups[p] = [];
      platformGroups[p].push(job);
    });

    let rows = '';
    jobs.slice(0, 50).forEach((job, i) => {
      rows += `
        <tr style="border-bottom: 1px solid #2d2d2d;">
          <td style="padding: 12px; color: #e0e0e0;">${i + 1}</td>
          <td style="padding: 12px;">
            <a href="${job.jobLink}" style="color: #6c63ff; text-decoration: none; font-weight: 600;">${job.title}</a>
          </td>
          <td style="padding: 12px; color: #b0b0b0;">${job.company || '—'}</td>
          <td style="padding: 12px; color: #b0b0b0;">${job.location || '—'}</td>
          <td style="padding: 12px; color: #4ade80;">${job.salary || '—'}</td>
          <td style="padding: 12px;">
            <span style="background: #1e1e2e; color: #6c63ff; padding: 4px 8px; border-radius: 12px; font-size: 12px;">
              ${job.platform}
            </span>
          </td>
        </tr>`;
    });

    const platformSummary = Object.entries(platformGroups)
      .map(([p, list]) => `<span style="margin-right:16px;"><strong>${p}</strong>: ${list.length}</span>`)
      .join(' ');

    return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 900px; margin: 0 auto; background: #0f0f1a; color: #ffffff; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #6c63ff, #3b82f6); padding: 30px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">🤖 Job Scraper Bot — Daily Digest</h1>
        <p style="margin: 8px 0 0; opacity: 0.9;">${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div style="padding: 24px;">
        <div style="background: #1a1a2e; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <h3 style="margin: 0 0 8px; color: #6c63ff;">📊 Summary</h3>
          <p style="margin: 0; font-size: 18px;"><strong>${jobs.length}</strong> new jobs found</p>
          <p style="margin: 8px 0 0; font-size: 14px; color: #888;">${platformSummary}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; background: #1a1a2e; border-radius: 8px; overflow: hidden;">
          <thead>
            <tr style="background: #252540;">
              <th style="padding: 12px; text-align: left; color: #6c63ff;">#</th>
              <th style="padding: 12px; text-align: left; color: #6c63ff;">Title</th>
              <th style="padding: 12px; text-align: left; color: #6c63ff;">Company</th>
              <th style="padding: 12px; text-align: left; color: #6c63ff;">Location</th>
              <th style="padding: 12px; text-align: left; color: #6c63ff;">Salary</th>
              <th style="padding: 12px; text-align: left; color: #6c63ff;">Platform</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        ${jobs.length > 50 ? `<p style="text-align:center; color:#888; margin-top:16px;">...and ${jobs.length - 50} more jobs</p>` : ''}
      </div>

      <div style="background: #1a1a2e; padding: 16px; text-align: center; color: #555; font-size: 12px;">
        Sent by Job Scraper Bot • ${new Date().toISOString()}
      </div>
    </div>`;
  }
}

module.exports = EmailNotifier;
