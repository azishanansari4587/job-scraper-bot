const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Resume = sequelize.define('Resume', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    filename: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    originalName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    parsedText: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
    },
}, {
    tableName: 'resumes',
    timestamps: true,
});

module.exports = Resume;
