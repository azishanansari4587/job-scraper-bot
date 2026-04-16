const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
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
    keyword: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    location: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: 'Remote',
    },
    platform: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: 'all',
    },
    cronTime: {
        type: DataTypes.STRING(5),   // "09:00"
        allowNull: false,
        field: 'cron_time',
    },
    cronDays: {
        type: DataTypes.STRING(100), // "mon,tue,wed,thu,fri"
        allowNull: false,
        defaultValue: 'mon,tue,wed,thu,fri',
        field: 'cron_days',
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active',
    },
    lastRun: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'last_run',
    },
}, {
    tableName: 'schedules',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

module.exports = Schedule;
