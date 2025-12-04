const geofence = () => {
    const isWithinRadius = ({ lat, lng }, { centerLat, centerLng, radiusKm }) => {
        return true;
    };
    return { isWithinRadius };
};

module.exports = geofence;






















