import { useState } from 'react';
import { uploadFile } from '../../lib/api';
import FileUpload from '../../components/shared/FileUpload';
import Button from '../../components/shared/UI/Button';

export default function ImportPage() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info');
    const [duplicates, setDuplicates] = useState([]);
    const [duplicateActions, setDuplicateActions] = useState({});

    const onFileSelect = (files) => {
        if (files && files.length > 0) {
            setFile(files[0]);
            setPreview(null);
            setMessage('');
            setDuplicates([]);
            setDuplicateActions({});
        }
    };

    const onPreview = async () => {
        if (!file) return;
        setLoading(true);
        setMessage('');
        try {
            const res = await uploadFile('/import/preview', file);
            console.log('Preview response:', res); // Debug log
            setPreview(res);
            setDuplicates(res.duplicates || []);
            setMessageType('success');
            setMessage(`Đã tải xem trước ${res.total} dòng dữ liệu mới${res.duplicate_count ? ` và ${res.duplicate_count} giao dịch trùng lặp` : ''}`);
        } catch (e) {
            console.error('Preview error:', e); // Debug log
            setMessageType('error');
            setMessage('Lỗi xem trước dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const onCommit = async () => {
        if (!file) return;
        setLoading(true);
        setMessage('');
        try {
            const res = await uploadFile('/import/commit', file);
            setMessageType('success');
            setMessage(`Import thành công: tạo ${res.created} giao dịch, bỏ qua ${res.skipped} giao dịch trùng lặp`);
            setPreview(null);
            setFile(null);
            setDuplicates([]);
            setDuplicateActions({});
        } catch (e) {
            setMessageType('error');
            setMessage('Lỗi import dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleDuplicateAction = (duplicateId, action) => {
        setDuplicateActions(prev => ({
            ...prev,
            [duplicateId]: action
        }));
    };

    const onHandleDuplicates = async () => {
        if (duplicates.length === 0) return;

        setLoading(true);
        setMessage('');
        try {
            const actions = duplicates.map(dup => ({
                duplicate_id: dup.duplicate_id,
                action: duplicateActions[dup.duplicate_id] || 'skip',
                ...dup
            }));

            const res = await uploadFile('/import/handle-duplicates', null, { duplicateActions: actions });
            setMessageType('success');
            setMessage(res.message);
            setDuplicates([]);
            setDuplicateActions({});
        } catch (e) {
            setMessageType('error');
            setMessage('Lỗi xử lý giao dịch trùng lặp');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFile(null);
        setPreview(null);
        setMessage('');
    };

    return (
        <div className="p-6 space-y-8">
            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    📤 Import Sao kê Ngân hàng
                </h1>
                <p className="mt-3 text-lg text-gray-600">Tải lên file sao kê ngân hàng để import giao dịch</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 px-6 py-3 rounded-full border border-orange-200">
                        <span className="text-sm font-medium text-orange-700">
                            📊 Import dữ liệu nhanh chóng và chính xác
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Enhanced Upload Section */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-lg p-6">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                            <span className="text-xl">📁</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Tải lên file</h3>
                    </div>


                    {!file ? (
                        <FileUpload
                            onFileSelect={onFileSelect}
                            accept=".xlsx,.xls,.csv"
                            disabled={loading}
                        />
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                                <div className="flex items-center">
                                    <span className="text-2xl mr-3">📄</span>
                                    <div>
                                        <p className="font-medium text-gray-900">{file.name}</p>
                                        <p className="text-sm text-gray-600">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <Button onClick={resetForm} variant="secondary" className="text-sm">
                                    ✕
                                </Button>
                            </div>

                            <div className="flex space-x-3">
                                <Button
                                    onClick={onPreview}
                                    disabled={loading}
                                    className="flex-1"
                                >
                                    {loading ? 'Đang xử lý...' : '👁️ Xem trước'}
                                </Button>
                                <Button
                                    onClick={onCommit}
                                    disabled={loading || !preview}
                                    className="flex-1"
                                >
                                    {loading ? 'Đang import...' : '📤 Import'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {message && (
                        <div className={`mt-4 p-4 rounded-lg ${messageType === 'success'
                            ? 'bg-green-50 text-green-800 border border-green-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                            }`}>
                            {message}
                        </div>
                    )}
                </div>

                {/* Instructions */}
                <div className="card p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Hướng dẫn</h3>
                    <div className="space-y-4 text-sm text-gray-600">
                        <div className="flex items-start">
                            <span className="text-blue-600 mr-2">1.</span>
                            <p>Tải lên file Excel (.xlsx, .xls) hoặc CSV từ sao kê ngân hàng</p>
                        </div>
                        <div className="flex items-start">
                            <span className="text-blue-600 mr-2">2.</span>
                            <p>Click "Xem trước" để kiểm tra dữ liệu trước khi import</p>
                        </div>
                        <div className="flex items-start">
                            <span className="text-blue-600 mr-2">3.</span>
                            <p>Click "Import" để lưu dữ liệu vào hệ thống</p>
                        </div>
                        <div className="flex items-start">
                            <span className="text-blue-600 mr-2">4.</span>
                            <p>Hệ thống sẽ tự động phát hiện và bỏ qua giao dịch trùng lặp</p>
                        </div>
                    </div>

                    <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                        <h4 className="font-medium text-yellow-800 mb-2">Lưu ý quan trọng:</h4>
                        <ul className="text-sm text-yellow-700 space-y-1">
                            <li>• File phải có các cột: Ngày giao dịch, Số GD, Nội dung giao dịch</li>
                            <li>• Hệ thống sẽ tự động phân loại Thu/Chi và tính toán số tiền rút ra/gửi vào</li>
                            <li>• Dữ liệu sẽ được chuẩn hoá trước khi lưu</li>
                            <li>• Các cột: Số tiền rút ra, Số tiền gửi vào, Số dư, Tên TK đối ứng, TK đối ứng sẽ được tự động điền</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Enhanced Duplicates Section */}
            {duplicates.length > 0 && (
                <div className="mt-6 bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 rounded-xl shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <span className="text-xl">⚠️</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-orange-900">
                                    Giao dịch trùng lặp ({duplicates.length} dòng)
                                </h3>
                                <p className="text-sm text-orange-700">Cần xử lý trước khi import</p>
                            </div>
                        </div>
                        <Button
                            onClick={onHandleDuplicates}
                            disabled={loading}
                            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                        >
                            {loading ? 'Đang xử lý...' : 'Xử lý trùng lặp'}
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-orange-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Ngày</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Số GD</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Số tiền</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Mô tả hiện tại</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Mô tả mới</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-orange-500 uppercase tracking-wider">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {duplicates.map((dup, index) => (
                                    <tr key={index} className="hover:bg-orange-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(dup.value_date).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {dup.ref_no || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {Number(dup.amount).toLocaleString('vi-VN')} VNĐ
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate" title={dup.duplicate_description}>
                                            {dup.duplicate_description}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate" title={dup.description}>
                                            {dup.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleDuplicateAction(dup.duplicate_id, 'merge')}
                                                    className={`px-3 py-1 rounded text-xs font-medium ${duplicateActions[dup.duplicate_id] === 'merge'
                                                        ? 'bg-green-100 text-green-800 border border-green-300'
                                                        : 'bg-gray-100 text-gray-800 border border-gray-300'
                                                        }`}
                                                >
                                                    Gộp
                                                </button>
                                                <button
                                                    onClick={() => handleDuplicateAction(dup.duplicate_id, 'skip')}
                                                    className={`px-3 py-1 rounded text-xs font-medium ${duplicateActions[dup.duplicate_id] === 'skip'
                                                        ? 'bg-red-100 text-red-800 border border-red-300'
                                                        : 'bg-gray-100 text-gray-800 border border-gray-300'
                                                        }`}
                                                >
                                                    Bỏ qua
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Enhanced Preview Table */}
            {preview?.success && (
                <div className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <span className="text-xl">📊</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Xem trước dữ liệu mới ({preview.total} dòng)
                                </h3>
                                <p className="text-sm text-gray-600">Hiển thị 200 dòng đầu tiên</p>
                            </div>
                        </div>
                        <div className="bg-purple-100 px-4 py-2 rounded-full">
                            <span className="text-sm font-medium text-purple-800">
                                📈 Dữ liệu sẵn sàng
                            </span>
                        </div>
                    </div>

                    {/* Debug info */}
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                            <strong>Debug:</strong> Data length: {preview.data?.length || 0},
                            Success: {preview.success ? 'true' : 'false'}
                        </p>
                    </div>

                    {preview.data && preview.data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày hiệu lực</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày giao dịch</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số GD</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nội dung giao dịch</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số tiền rút ra</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số tiền gửi vào</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số dư</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên TK đối ứng</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">TK đối ứng</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {preview.data.map((row, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.value_date ? new Date(row.value_date).toLocaleDateString('vi-VN') : ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.transaction_date ? new Date(row.transaction_date).toLocaleString('vi-VN', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit'
                                                }) : ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.ref_no || ''}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate" title={row.description}>
                                                {row.description || ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.amount_withdrawn ? Number(row.amount_withdrawn).toLocaleString('vi-VN') + ' VNĐ' : ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.amount_deposited ? Number(row.amount_deposited).toLocaleString('vi-VN') + ' VNĐ' : ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.balance ? Number(row.balance).toLocaleString('vi-VN') + ' VNĐ' : ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.counterparty || ''}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {row.counterpart_account || ''}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Không có dữ liệu để hiển thị</p>
                            <p className="text-sm text-gray-400 mt-2">
                                Có thể file không có dữ liệu hoặc định dạng không đúng
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


