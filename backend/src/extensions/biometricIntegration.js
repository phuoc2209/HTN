module.exports = () => {
    const pushEvent = async (payload) => { return { accepted: true }; };
    const fetchDeviceLogs = async (from, to) => { return []; };
    return { pushEvent, fetchDeviceLogs };
};






















