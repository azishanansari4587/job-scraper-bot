const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Job = sequelize.define('Job', {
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
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    company: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    location: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    platform: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: 'LinkedIn',
    },
    jobLink: {
        type: DataTypes.STRING(500),
        allowNull: true,
        unique: true,
        field: 'job_link',
    },
    salaryRange: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'salary_range',
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    postedAt: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'posted_at',
    },
    status: {
        type: DataTypes.ENUM('new', 'applied', 'rejected', 'interview'),
        defaultValue: 'new',
    },
    autoApplied: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'auto_applied',
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
    },
    createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
    },
}, {
    tableName: 'jobs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
});

module.exports = Job;
