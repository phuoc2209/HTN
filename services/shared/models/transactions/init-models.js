// This file will be copied from backend/src/modules/transactions/models/init-models.js
// We need to create a shared models directory structure

const path = require('path');
const fs = require('fs');

// For now, we'll require from the original location
// In production, copy models to shared directory
const originalPath = path.join(__dirname, '../../../../backend/src/modules/transactions/models/init-models.js');

if (fs.existsSync(originalPath)) {
    module.exports = require(originalPath);
} else {
    // Fallback - basic model initialization
    module.exports = (sequelize) => {
        const { DataTypes } = require('sequelize');
        // Return empty models if original doesn't exist
        // This will be populated when copying from backend
        return {};
    };
}










