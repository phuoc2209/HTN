#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const BACKEND_DIR = path.join(__dirname, '../backend/src');
const SERVICES_DIR = path.join(__dirname, '../services');

// Service configurations
const SERVICES = {
    'auth-service': {
        name: 'auth-service',
        port: 3001,
        models: ['transactions/users.js', 'transactions/departments.js'],
        controllers: ['transactions/authController.js'],
        routes: ['transactions/authRoutes.js']
    },
    'transactions-service': {
        name: 'transactions-service',
        port: 3002,
        models: ['transactions'],
        controllers: ['transactions'],
        routes: ['transactions'],
        exclude: ['authController.js', 'authRoutes.js']
    },
    'attendance-service': {
        name: 'attendance-service',
        port: 3003,
        models: ['attendance'],
        controllers: ['attendance'],
        routes: ['attendance']
    },
    'hr-service': {
        name: 'hr-service',
        port: 3004,
        models: ['hr'],
        controllers: ['hr'],
        routes: ['hr']
    },
    'itsupport-service': {
        name: 'itsupport-service',
        port: 3005,
        models: ['it-support'],
        controllers: ['it-support'],
        routes: ['it-support']
    }
};

function copyFile(src, dest) {
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }
    fs.copyFileSync(src, dest);
    console.log(`✓ Copied: ${src} -> ${dest}`);
}

function copyDirectory(src, dest, exclude = []) {
    if (!fs.existsSync(src)) {
        console.warn(`⚠ Directory not found: ${src}`);
        return;
    }

    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }

    const files = fs.readdirSync(src);
    files.forEach(file => {
        const srcPath = path.join(src, file);
        const destPath = path.join(dest, file);
        const stat = fs.statSync(srcPath);

        if (exclude.includes(file)) {
            console.log(`⊘ Excluded: ${file}`);
            return;
        }

        if (stat.isDirectory()) {
            copyDirectory(srcPath, destPath, exclude);
        } else {
            copyFile(srcPath, destPath);
        }
    });
}

function createServiceStructure(serviceConfig) {
    const serviceDir = path.join(SERVICES_DIR, serviceConfig.name);
    
    // Create directories
    const dirs = ['controllers', 'routes', 'models', 'services', 'config'];
    dirs.forEach(dir => {
        const dirPath = path.join(serviceDir, dir);
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }
    });

    // Copy models
    if (Array.isArray(serviceConfig.models)) {
        serviceConfig.models.forEach(modelPath => {
            const srcPath = path.join(BACKEND_DIR, 'modules', modelPath);
            const destPath = path.join(serviceDir, 'models', path.basename(modelPath));
            copyFile(srcPath, destPath);
        });
    } else {
        const srcPath = path.join(BACKEND_DIR, 'modules', serviceConfig.models);
        const destPath = path.join(serviceDir, 'models');
        copyDirectory(srcPath, destPath);
    }

    // Copy controllers
    if (Array.isArray(serviceConfig.controllers)) {
        serviceConfig.controllers.forEach(controllerPath => {
            const srcPath = path.join(BACKEND_DIR, 'modules', controllerPath);
            if (fs.statSync(srcPath).isDirectory()) {
                const destPath = path.join(serviceDir, 'controllers');
                const exclude = serviceConfig.exclude || [];
                copyDirectory(srcPath, destPath, exclude);
            } else {
                const destPath = path.join(serviceDir, 'controllers', path.basename(controllerPath));
                copyFile(srcPath, destPath);
            }
        });
    }

    // Copy routes
    if (Array.isArray(serviceConfig.routes)) {
        serviceConfig.routes.forEach(routePath => {
            const srcPath = path.join(BACKEND_DIR, 'modules', routePath);
            if (fs.statSync(srcPath).isDirectory()) {
                const destPath = path.join(serviceDir, 'routes');
                const exclude = serviceConfig.exclude || [];
                copyDirectory(srcPath, destPath, exclude);
            } else {
                const destPath = path.join(serviceDir, 'routes', path.basename(routePath));
                copyFile(srcPath, destPath);
            }
        });
    }

    console.log(`\n✅ Created service structure: ${serviceConfig.name}\n`);
}

console.log('🚀 Starting migration to microservices...\n');

// Create each service
Object.values(SERVICES).forEach(serviceConfig => {
    createServiceStructure(serviceConfig);
});

console.log('✨ Migration completed!');
console.log('\n📝 Next steps:');
console.log('1. Review and update each service\'s server.js');
console.log('2. Update route imports to use shared packages');
console.log('3. Update controllers to use shared error handling');
console.log('4. Test each service independently');
console.log('5. Run docker-compose up to start all services');










