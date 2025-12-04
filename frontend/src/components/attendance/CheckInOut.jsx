import React, { useState } from 'react';
import Button from '../shared/UI/Button';
import Input from '../shared/UI/Input';

const CheckInOut = ({ onCheckIn, onCheckOut, isCheckedIn, location, onLocationChange }) => {
    const [loading, setLoading] = useState(false);
    const [note, setNote] = useState('');

    const handleCheckIn = async () => {
        setLoading(true);
        try {
            await onCheckIn({ location, note });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        setLoading(true);
        try {
            await onCheckOut({ location, note });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Chấm công</h2>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vị trí hiện tại
                </label>
                <Input
                    type="text"
                    value={location || ''}
                    onChange={(e) => onLocationChange(e.target.value)}
                    placeholder="Nhập địa chỉ hoặc để trống"
                />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú
                </label>
                <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chú (tùy chọn)"
                />
            </div>

            <div className="flex gap-4">
                {!isCheckedIn ? (
                    <Button
                        onClick={handleCheckIn}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md"
                    >
                        {loading ? 'Đang check-in...' : 'Check-in'}
                    </Button>
                ) : (
                    <Button
                        onClick={handleCheckOut}
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md"
                    >
                        {loading ? 'Đang check-out...' : 'Check-out'}
                    </Button>
                )}
            </div>

            <div className="mt-4 text-sm text-gray-600">
                Trạng thái: {isCheckedIn ? 'Đã check-in' : 'Chưa check-in'}
            </div>
        </div>
    );
};

export default CheckInOut;