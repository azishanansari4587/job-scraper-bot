const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ScraperRun = sequelize.define('ScraperRun', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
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
        type: DataTypes.ENUM('running', 'success', 'failed'),
        defaultValue: 'running',
    },
}, {
    tableName: 'scraper_runs',
    timestamps: false,
});

module.exports = ScraperRun;
