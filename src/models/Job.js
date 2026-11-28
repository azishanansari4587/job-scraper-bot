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
    country: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    emirate: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    city: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    category: {
        type: DataTypes.ENUM('IT', 'NON_IT', 'UNKNOWN'),
        allowNull: false,
        defaultValue: 'UNKNOWN',
    },
    subCategory: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'sub_category',
    },
    employmentType: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'employment_type',
    },
    platform: {
        type: DataTypes.STRING(50),
        allowNull: true,
        defaultValue: 'Bayt',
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
    salaryMin: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'salary_min',
    },
    salaryMax: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'salary_max',
    },
    salaryCurrency: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'AED',
        field: 'salary_currency',
    },
    experienceMin: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'experience_min',
    },
    experienceMax: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'experience_max',
    },
    visaInfo: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'visa_info',
    },
    description: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
    },
    postedAt: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'posted_at',
    },
    postedAtDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: 'posted_at_date',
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
    contactEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'contact_email',
    },
    applyUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'apply_url',
    },
    applyMethod: {
        type: DataTypes.ENUM('email', 'portal', 'unknown'),
        allowNull: false,
        defaultValue: 'unknown',
        field: 'apply_method',
    },
    descriptionHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
        field: 'description_hash',
    },
    dedupeHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
        field: 'dedupe_hash',
    },
    scamRisk: {
        type: DataTypes.ENUM('low', 'medium', 'high'),
        allowNull: false,
        defaultValue: 'low',
        field: 'scam_risk',
    },
    scamReasons: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'scam_reasons',
    },
    matchScore: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'match_score',
    },
    matchReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'match_reason',
    },
    analyzedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'analyzed_at',
    },
    fitLevel: {
        type: DataTypes.ENUM('FRESHER_FRIENDLY', 'JUNIOR', 'EXPERIENCED'),
        allowNull: false,
        defaultValue: 'JUNIOR',
        field: 'fit_level',
    },
    walkIn: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'walk_in',
    },
    walkInDetails: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'walk_in_details',
    },
    isAgency: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_agency',
    },
    applyToday: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'apply_today',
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
