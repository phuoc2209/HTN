import React, { useState } from 'react';

const TimeRangeSelector = ({ onTimeRangeChange, initialValue = 'current_month' }) => {
    const [selectedRange, setSelectedRange] = useState(initialValue);

    const timeRanges = [
        { value: 'current_month', label: 'Tháng hiện tại', type: 'month' },
        { value: 'last_month', label: 'Tháng trước', type: 'month' },
        { value: 'current_quarter', label: 'Quý hiện tại', type: 'quarter' },
        { value: 'last_quarter', label: 'Quý trước', type: 'quarter' },
        { value: 'current_year', label: 'Năm hiện tại', type: 'year' },
        { value: 'last_year', label: 'Năm trước', type: 'year' },
        { value: 'last_3_months', label: '3 tháng gần nhất', type: 'custom' },
        { value: 'last_6_months', label: '6 tháng gần nhất', type: 'custom' },
        { value: 'last_12_months', label: '12 tháng gần nhất', type: 'custom' },
    ];

    const handleChange = (e) => {
        const value = e.target.value;
        setSelectedRange(value);

        // Calculate date range based on selection
        const dateRange = calculateDateRange(value);
        onTimeRangeChange(dateRange);
    };

    const calculateDateRange = (range) => {
        const now = new Date();
        console.log('🕐 Current date:', now);
        let fromDate, toDate;

        switch (range) {
            case 'current_month':
                fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
                toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;

            case 'last_month':
                fromDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                toDate = new Date(now.getFullYear(), now.getMonth(), 0);
                break;

            case 'current_quarter':
                const currentQuarter = Math.floor(now.getMonth() / 3);
                fromDate = new Date(now.getFullYear(), currentQuarter * 3, 1);
                toDate = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 0);
                break;

            case 'last_quarter':
                const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
                const lastQuarterYear = lastQuarter < 0 ? now.getFullYear() - 1 : now.getFullYear();
                const adjustedLastQuarter = lastQuarter < 0 ? 3 : lastQuarter;
                fromDate = new Date(lastQuarterYear, adjustedLastQuarter * 3, 1);
                toDate = new Date(lastQuarterYear, (adjustedLastQuarter + 1) * 3, 0);
                break;

            case 'current_year':
                fromDate = new Date(now.getFullYear(), 0, 1);
                toDate = new Date(now.getFullYear(), 11, 31);
                break;

            case 'last_year':
                fromDate = new Date(now.getFullYear() - 1, 0, 1);
                toDate = new Date(now.getFullYear() - 1, 11, 31);
                break;

            case 'last_3_months':
                fromDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
                toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;

            case 'last_6_months':
                fromDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
                toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;

            case 'last_12_months':
                fromDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
                toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;

            default:
                fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
                toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }

        const result = {
            from: fromDate.toISOString().split('T')[0],
            to: toDate.toISOString().split('T')[0],
            range: range
        };

        console.log('📅 Calculated date range:', result);
        return result;
    };

    const getCurrentSelectionLabel = () => {
        const selected = timeRanges.find(range => range.value === selectedRange);
        return selected ? selected.label : 'Chọn khoảng thời gian';
    };

    return (
        <div className="relative">
            <select
                value={selectedRange}
                onChange={handleChange}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 cursor-pointer"
            >
                <option value="" disabled>
                    📅 Chọn khoảng thời gian
                </option>
                <optgroup label="📆 Theo tháng">
                    <option value="current_month">Tháng hiện tại</option>
                    <option value="last_month">Tháng trước</option>
                </optgroup>
                <optgroup label="📊 Theo quý">
                    <option value="current_quarter">Quý hiện tại</option>
                    <option value="last_quarter">Quý trước</option>
                </optgroup>
                <optgroup label="🗓️ Theo năm">
                    <option value="current_year">Năm hiện tại</option>
                    <option value="last_year">Năm trước</option>
                </optgroup>
                <optgroup label="⏰ Khoảng tùy chỉnh">
                    <option value="last_3_months">3 tháng gần nhất</option>
                    <option value="last_6_months">6 tháng gần nhất</option>
                    <option value="last_12_months">12 tháng gần nhất</option>
                </optgroup>
            </select>

            {/* Custom dropdown arrow */}
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>

            {/* Selected range indicator */}
            <div className="mt-1 text-xs text-gray-500">
                📅 {getCurrentSelectionLabel()}
            </div>
        </div>
    );
};

export default TimeRangeSelector;
