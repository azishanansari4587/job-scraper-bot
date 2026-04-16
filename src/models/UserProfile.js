const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserProfile = sequelize.define('UserProfile', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'user_id',
        unique: true,
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    phone: {
        type: DataTypes.STRING(50),
        allowNull: true,
    },
    location: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: true,
        description: 'Current or target job title'
    },
    skills: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Comma separated list of skills'
    },
    experience: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Plain text description of work experience'
    },
    education: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Plain text description of education'
    },
    baseResumeText: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
        field: 'base_resume_text',
        description: 'Full text of the original base resume'
    },
}, {
    tableName: 'user_profiles',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

module.exports = UserProfile;
