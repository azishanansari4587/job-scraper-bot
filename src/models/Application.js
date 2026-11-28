const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'user_id',
    },
    jobId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'job_id',
    },
    toEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'to_email',
    },
    subject: {
        type: DataTypes.STRING(500),
        allowNull: true,
    },
    body: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
    },
    attachmentPath: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'attachment_path',
    },
    status: {
        type: DataTypes.ENUM('draft', 'approved', 'sent', 'failed', 'skipped'),
        allowNull: false,
        defaultValue: 'draft',
    },
    approvedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'approved_at',
    },
    sentAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'sent_at',
    },
    messageId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'message_id',
    },
    error: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'applications',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

module.exports = Application;
