const nodemailer = require('nodemailer');
const config = require('../config/env');

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatAedSalary(job) {
  if (job?.salaryMin || job?.salaryMax) {
    const min = job.salaryMin ? Number(job.salaryMin).toLocaleString() : '?';
    const max = job.salaryMax ? Number(job.salaryMax).toLocaleString() : '?';
    return `${min}–${max} AED/mo`;
  }
  return job?.salaryRange || job?.salary || '—';
}

/**
 * Email Notifier — Sends daily UAE/Gulf digest of new IT & Non-IT jobs via Nodemailer.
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

  ensureTransporter() {
    if (this.transporter) return this.transporter;
    if (config.email.user && config.email.pass) {
      this.transporter = nodemailer.createTransport({
        host: config.email.host,
        port: config.email.port,
        secure: config.email.port === 465,
        auth: { user: config.email.user, pass: config.email.pass },
      });
      return this.transporter;
    }
    return null;
  }

  async sendDailyDigest(jobs) {
    return await this.sendGulfDigest(config.email.to, jobs, 'Daily UAE / Gulf Digest');
  }

  async sendToUser(toEmail, jobs, keyword) {
    return await this.sendGulfDigest(toEmail, jobs, keyword);
  }

  async sendGulfDigest(toEmail, jobs, keyword = 'UAE / Gulf Jobs') {
    const safeJobs = (jobs || []).filter((j) => j.scamRisk !== 'high');
    if (safeJobs.length === 0) {
      console.log('📧 Digest skipped (no non-scam jobs to email)');
      return { sent: false, reason: 'no_safe_jobs' };
    }

    if (config.mailer.dryRun) {
      console.log(`🧪 [DRY_RUN] Would send Gulf digest to ${toEmail || config.email.to} (${safeJobs.length} jobs)`);
      return { sent: false, dryRun: true, count: safeJobs.length };
    }

    const transporter = this.ensureTransporter();
    if (!transporter || !toEmail) {
      console.log('📧 Digest skipped (SMTP credentials or recipient missing)');
      return { sent: false, reason: 'smtp_not_configured' };
    }

    const html = this.buildGulfDigestHTML(safeJobs, keyword);
    try {
      const info = await transporter.sendMail({
        from: `"UAE/Gulf Job Hunter" <${config.email.user}>`,
        to: toEmail,
        subject: `🇦🇪 ${safeJobs.length} Gulf Matches (${keyword}) — ${new Date().toLocaleDateString('en-AE', { timeZone: config.scheduler.tzName })}`,
        html,
      });
      console.log(`📧 Gulf digest sent to ${toEmail} (${safeJobs.length} jobs)`);
      return { sent: true, messageId: info.messageId };
    } catch (error) {
      console.error(`📧 Digest email to ${toEmail} failed:`, error.message);
      return { sent: false, error: error.message };
    }
  }

  buildSectionRows(jobs) {
    return jobs.slice(0, 20).map((job, i) => `
      <tr style="border-bottom: 1px solid #2d2d2d;">
        <td style="padding: 10px; color: #e0e0e0;">${i + 1}</td>
        <td style="padding: 10px;">
          <a href="${escapeHtml(job.jobLink)}" style="color: #60a5fa; text-decoration: none; font-weight: 600;">${escapeHtml(job.title)}</a>
          <div style="font-size: 12px; color: #9ca3af;">${escapeHtml(job.company || 'Unknown')}</div>
        </td>
        <td style="padding: 10px; color: #d1d5db;">${escapeHtml(job.emirate || job.city || job.location || 'UAE')}</td>
        <td style="padding: 10px; color: #4ade80;">${escapeHtml(formatAedSalary(job))}</td>
        <td style="padding: 10px; color: #c084fc; font-weight: 700;">${typeof job.matchScore === 'number' ? `${job.matchScore}%` : '—'}</td>
      </tr>`).join('');
  }

  buildGulfDigestHTML(jobs, keyword = 'UAE / Gulf Jobs') {
    const safeJobs = (jobs || []).filter((j) => j.scamRisk !== 'high');
    const byScore = (a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1);
    const itJobs = safeJobs.filter((j) => j.category === 'IT').sort(byScore);
    const nonItJobs = safeJobs.filter((j) => j.category === 'NON_IT').sort(byScore);
    const otherJobs = safeJobs.filter((j) => j.category !== 'IT' && j.category !== 'NON_IT').sort(byScore);

    const renderTable = (title, list) => {
      if (list.length === 0) return '';
      return `
        <h3 style="margin: 22px 0 10px; color: #93c5fd;">${escapeHtml(title)} (${list.length})</h3>
        <table style="width: 100%; border-collapse: collapse; background: #1a1a2e; border-radius: 8px; overflow: hidden;">
          <thead>
            <tr style="background: #252540;">
              <th style="padding: 10px; text-align: left; color: #93c5fd;">#</th>
              <th style="padding: 10px; text-align: left; color: #93c5fd;">Role & Company</th>
              <th style="padding: 10px; text-align: left; color: #93c5fd;">Emirate</th>
              <th style="padding: 10px; text-align: left; color: #93c5fd;">Salary (AED)</th>
              <th style="padding: 10px; text-align: left; color: #93c5fd;">Match</th>
            </tr>
          </thead>
          <tbody>${this.buildSectionRows(list)}</tbody>
        </table>`;
    };

    return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 900px; margin: 0 auto; background: #0f0f1a; color: #ffffff; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #2563eb, #7c3aed); padding: 26px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">🇦🇪 UAE / Gulf Job Hunter Digest</h1>
        <p style="margin: 6px 0 0; opacity: 0.9;">${escapeHtml(keyword)} • ${safeJobs.length} safe matches</p>
      </div>
      <div style="padding: 20px;">
        ${renderTable('💻 Top IT Matches', itJobs)}
        ${renderTable('📊 Top Non-IT Matches', nonItJobs)}
        ${renderTable('🌐 Other Matches', otherJobs)}
      </div>
      <div style="background: #1a1a2e; padding: 14px; text-align: center; color: #6b7280; font-size: 12px;">
        Generated by UAE / Gulf Job Hunter (${escapeHtml(config.scheduler.tzName)})
      </div>
    </div>`;
  }

  /** Kept for backwards compatibility */
  buildEmailHTML(jobs) {
    return this.buildGulfDigestHTML(jobs, 'Daily Digest');
  }
}

module.exports = EmailNotifier;
