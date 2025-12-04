const AuditService = require('../modules/transactions/services/auditService');

// Middleware to automatically log CRUD operations
const auditMiddleware = (objectType, options = {}) => {
    return async (req, res, next) => {
        const originalSend = res.send;
        const auditService = new AuditService(req.models);

        // Store original request data for logging
        const originalBody = JSON.parse(JSON.stringify(req.body));
        const originalParams = JSON.parse(JSON.stringify(req.params));
        const originalQuery = JSON.parse(JSON.stringify(req.query));

        // Get before data for UPDATE operations
        let beforeData = null;
        if (req.method === 'PUT' || req.method === 'PATCH') {
            try {
                const modelName = objectType.toLowerCase();
                const model = req.models[modelName];
                if (model && req.params.id) {
                    const existingRecord = await model.findByPk(req.params.id);
                    if (existingRecord) {
                        beforeData = existingRecord.toJSON();
                    }
                }
            } catch (error) {
                console.error('Error getting before data:', error);
            }
        }

        // Override res.send to log after response
        res.send = function (data) {
            // Only log successful operations
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    const action = getActionFromMethod(req.method);
                    const objectId = getObjectId(req, options);

                    // Determine after data based on action
                    let afterData = null;
                    if (action === 'CREATE' || action === 'UPDATE') {
                        afterData = originalBody;
                    }

                    // Log asynchronously without blocking response
                    setImmediate(async () => {
                        await auditService.logAction(req, action, objectType, objectId, beforeData, afterData);
                    });
                } catch (error) {
                    console.error('Audit middleware error:', error);
                }
            }

            // Call original send
            originalSend.call(this, data);
        };

        next();
    };
};

function getActionFromMethod(method) {
    switch (method.toUpperCase()) {
        case 'POST': return 'CREATE';
        case 'PUT':
        case 'PATCH': return 'UPDATE';
        case 'DELETE': return 'DELETE';
        case 'GET': return 'VIEW';
        default: return 'UNKNOWN';
    }
}

function getObjectId(req, options) {
    if (options.objectIdField) {
        return req.params[options.objectIdField] || req.body[options.objectIdField];
    }

    // Default: try to get ID from params
    return req.params.id || req.params.transactionId || req.params.projectId;
}

// Specific audit middleware for transaction operations
const auditTransaction = (req, res, next) => {
    const auditService = new AuditService(req.models);

    // Store original data for comparison
    const originalBody = JSON.parse(JSON.stringify(req.body));

    res.on('finish', async () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
                let action, objectId, beforeData = null, afterData = null;

                switch (req.method) {
                    case 'POST':
                        if (req.path.includes('/assign')) {
                            action = 'ASSIGN';
                            objectId = originalBody.ids ? originalBody.ids.join(',') : null;
                            afterData = originalBody;
                            objectId = req.params.id;
                            afterData = originalBody;
                        } else {
                            action = 'CREATE';
                            afterData = originalBody;
                        }
                        break;

                    case 'PUT':
                    case 'PATCH':
                        action = 'UPDATE';
                        objectId = req.params.id;
                        afterData = originalBody;
                        break;

                    case 'DELETE':
                        action = 'DELETE';
                        objectId = req.params.id;
                        break;
                }

                await auditService.logAction(req, action, 'transactions', objectId, beforeData, afterData);
            } catch (error) {
                console.error('Transaction audit error:', error);
            }
        }
    });

    next();
};

module.exports = {
    auditMiddleware,
    auditTransaction
};