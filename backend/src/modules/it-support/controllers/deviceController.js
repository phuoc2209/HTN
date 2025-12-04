module.exports = (models) => {
    const Device = models.Device || models.devices;
    const User = models.User || models.users;

    // List devices
    const listDevices = async (req, res, next) => {
        try {
            const { device_type, assigned_to } = req.query;
            const where = {};

            if (device_type) where.device_type = device_type;
            if (assigned_to) where.assigned_to = assigned_to;

            const devices = await Device.findAll({
                where,
                include: [
                    { model: User, as: 'assignedUser', attributes: ['id', 'name', 'email'] }
                ],
                order: [['device_name', 'ASC']]
            });

            res.json(devices);
        } catch (error) {
            next(error);
        }
    };

    // Create device
    const createDevice = async (req, res, next) => {
        try {
            const { device_name, device_type, serial_number, assigned_to, license, notes } = req.body;

            const device = await Device.create({
                device_name,
                device_type,
                serial_number,
                assigned_to,
                license,
                notes
            });

            const fullDevice = await Device.findByPk(device.id, {
                include: [{ model: User, as: 'assignedUser', attributes: ['id', 'name', 'email'] }]
            });

            res.status(201).json(fullDevice);
        } catch (error) {
            next(error);
        }
    };

    // Update device
    const updateDevice = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { device_name, device_type, serial_number, assigned_to, license, notes } = req.body;

            const device = await Device.findByPk(id);
            if (!device) {
                return res.status(404).json({ message: 'Device không tồn tại' });
            }

            await device.update({ device_name, device_type, serial_number, assigned_to, license, notes });

            const fullDevice = await Device.findByPk(id, {
                include: [{ model: User, as: 'assignedUser', attributes: ['id', 'name', 'email'] }]
            });

            res.json(fullDevice);
        } catch (error) {
            next(error);
        }
    };

    // Delete device
    const deleteDevice = async (req, res, next) => {
        try {
            const { id } = req.params;

            const device = await Device.findByPk(id);
            if (!device) {
                return res.status(404).json({ message: 'Device không tồn tại' });
            }

            await device.destroy();
            res.json({ message: 'Device đã được xóa' });
        } catch (error) {
            next(error);
        }
    };

    return {
        listDevices,
        createDevice,
        updateDevice,
        deleteDevice
    };
};
