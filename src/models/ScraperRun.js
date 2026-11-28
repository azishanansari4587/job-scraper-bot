const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ScraperRun = sequelize.define('ScraperRun', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'user_id',
    },
    platform: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    keyword: {
        type: DataTypes.STRING(200),
        allowNull: true,
    },
    location: {
        type: DataTypes.STRING(200),
        allowNull: true,
    },
    status: {
        type: DataTypes.ENUM('running', 'success', 'failed', 'degraded'),
        defaultValue: 'running',
    },
    jobsFound: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'jobs_found',
    },
    jobsNew: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'jobs_new',
    },
    errorText: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'error_text',
    },
    durationMs: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'duration_ms',
    },
}, {
    tableName: 'scraper_runs',
    timestamps: false,
});

module.exports = ScraperRun;
