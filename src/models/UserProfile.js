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
        description: 'Current or target job title',
    },
    skills: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Comma separated list of skills',
    },
    experience: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Plain text description of work experience',
    },
    education: {
        type: DataTypes.TEXT,
        allowNull: true,
        description: 'Plain text description of education',
    },
    baseResumeText: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
        field: 'base_resume_text',
        description: 'Full text of the original base resume',
    },
    targetCountries: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'target_countries',
    },
    targetRoleGroups: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'target_role_groups',
    },
    visaStatus: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'visa_status',
    },
    noticePeriod: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'notice_period',
    },
    expectedSalary: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'expected_salary',
    },
    linkedinUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'linkedin_url',
    },
    portfolioUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'portfolio_url',
    },
    projects: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    certifications: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    languages: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'user_profiles',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

module.exports = UserProfile;
