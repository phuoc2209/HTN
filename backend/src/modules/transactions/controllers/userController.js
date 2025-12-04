exports.list = async (req, res) => {
    try {
        console.log('🔍 Starting user list request...');
        const { users } = req.models;

        const rows = await users.findAll({
            order: [['created_at', 'DESC']]
        });

        console.log(`📊 Found ${rows.length} users in database`);

        // Simple processing to avoid errors
        const processedRows = rows.map(user => {
            const userData = user.toJSON();

            // Simple role handling - just ensure it's an array
            if (!userData.role) {
                userData.role = ['viewer'];
            } else if (typeof userData.role === 'string') {
                try {
                    const parsed = JSON.parse(userData.role);
                    userData.role = Array.isArray(parsed) ? parsed : [parsed];
                } catch (e) {
                    userData.role = [userData.role];
                }
            } else if (!Array.isArray(userData.role)) {
                userData.role = [userData.role];
            }

            // Ensure all roles are strings
            userData.role = userData.role.map(role => String(role));

            return userData;
        });

        console.log('✅ Successfully processed all users');
        return res.json({ success: true, data: processedRows });
    } catch (e) {
        console.error('❌ Error in user list:', e);
        console.error('Stack trace:', e.stack);
        return res.status(500).json({
            success: false,
            message: 'Lỗi tải danh sách người dùng',
            error: process.env.NODE_ENV === 'development' ? e.message : undefined
        });
    }
};

exports.getById = async (req, res) => {
    try {
        const { users } = req.models;
        const user = await users.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
        }

        const userData = user.toJSON();

        // Handle role data formatting
        if (userData.role) {
            try {
                const parsed = JSON.parse(userData.role);
                if (Array.isArray(parsed)) {
                    userData.role = parsed
                        .map(role => String(role).trim())
                        .filter(role => role && role !== '');
                } else {
                    userData.role = [String(parsed).trim()].filter(role => role && role !== '');
                }
            } catch (e) {
                userData.role = [String(userData.role).trim()].filter(role => role && role !== '');
            }
        } else {
            userData.role = ['viewer'];
        }

        // Ensure we have at least one role
        if (!userData.role || userData.role.length === 0) {
            userData.role = ['viewer'];
        }

        return res.json({ success: true, data: userData });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải thông tin người dùng' });
    }
};

exports.create = async (req, res) => {
    try {
        const { users } = req.models;

        // Ensure role is properly formatted
        const userData = { ...req.body };
        if (userData.role) {
            if (!Array.isArray(userData.role)) {
                userData.role = [userData.role];
            }
        } else {
            userData.role = ['viewer']; // Default role
        }

        const row = await users.create(userData);

        // Send notification about user creation
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'success',
            'Tạo người dùng mới',
            `Đã tạo người dùng mới: ${userData.name || userData.email}`,
            { user_id: row.id, user_name: userData.name, user_email: userData.email }
        );

        // Return properly formatted data
        const responseData = row.toJSON();
        if (responseData.role) {
            try {
                const parsed = JSON.parse(responseData.role);
                if (Array.isArray(parsed)) {
                    responseData.role = parsed
                        .map(role => String(role).trim())
                        .filter(role => role && role !== '');
                } else {
                    responseData.role = [String(parsed).trim()].filter(role => role && role !== '');
                }
            } catch (e) {
                responseData.role = [String(responseData.role).trim()].filter(role => role && role !== '');
            }
        }

        // Ensure we have at least one role
        if (!responseData.role || responseData.role.length === 0) {
            responseData.role = ['viewer'];
        }

        return res.json({ success: true, data: responseData });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo người dùng' });
    }
};

exports.update = async (req, res) => {
    try {
        console.log('🔄 Starting user update...');
        console.log('Update data received:', req.body);
        console.log('User ID:', req.params.id);

        const { users } = req.models;

        // Get user info before update
        const userBefore = await users.findByPk(req.params.id);
        if (!userBefore) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        console.log('User before update:', userBefore.toJSON());

        // Prepare update data
        const updateData = { ...req.body };

        // Handle password - remove if empty
        if (updateData.password && updateData.password.trim() === '') {
            delete updateData.password;
        }

        // Handle role - clean and validate
        if (updateData.role) {
            if (!Array.isArray(updateData.role)) {
                updateData.role = [updateData.role];
            }
            // Filter and clean roles - remove empty strings and null values
            updateData.role = updateData.role
                .map(role => String(role).trim())
                .filter(role => role && role !== '' && role !== 'null' && role !== 'undefined');

            if (updateData.role.length === 0) {
                updateData.role = ['viewer'];
            }
        } else {
            // If no role provided, keep existing role
            delete updateData.role;
        }

        console.log('Processed update data:', updateData);

        // Update user - use find and save instead of update to trigger setters
        const user = await users.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }

        // Update user properties
        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                console.log(`Setting user.${key} =`, updateData[key]);
                user[key] = updateData[key];
            }
        });

        console.log('User before save:', user.toJSON());

        // Try direct SQL update for role to bypass Sequelize issues
        if (updateData.role) {
            const roleJson = JSON.stringify(updateData.role);
            console.log('🔧 Direct SQL update with role:', roleJson);

            await req.db.query(
                'UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?',
                { replacements: [roleJson, req.params.id] }
            );
            console.log('✅ Direct SQL update completed');
        }

        // Update other fields normally
        const fieldsToUpdate = { ...updateData };
        delete fieldsToUpdate.role; // Role already updated via SQL

        Object.keys(fieldsToUpdate).forEach(key => {
            if (fieldsToUpdate[key] !== undefined) {
                console.log(`Setting user.${key} =`, fieldsToUpdate[key]);
                user[key] = fieldsToUpdate[key];
            }
        });

        if (Object.keys(fieldsToUpdate).length > 0) {
            await user.save();
            console.log('✅ Other fields updated');
        }

        console.log('✅ Update completed successfully');

        // Force reload from database to verify
        await user.reload();
        console.log('User after reload:', user.toJSON());

        // Also get fresh from database using raw query to check actual DB value
        try {
            const [rawResults] = await req.db.query(
                'SELECT id, name, email, role FROM users WHERE id = ?',
                { replacements: [req.params.id], type: req.db.QueryTypes.SELECT }
            );
            console.log('Raw database value:', rawResults);
        } catch (rawQueryError) {
            console.log('Raw query error:', rawQueryError.message);
        }

        // Also get fresh from database
        const updatedUser = await users.findByPk(req.params.id);
        console.log('Fresh user from database:', updatedUser?.toJSON());

        return res.json({
            success: true,
            message: 'Cập nhật thành công'
        });

    } catch (e) {
        console.error('❌ Error updating user:', e);
        console.error('Stack trace:', e.stack);
        return res.status(500).json({
            success: false,
            message: 'Lỗi cập nhật người dùng',
            error: process.env.NODE_ENV === 'development' ? e.message : undefined
        });
    }
};

