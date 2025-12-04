import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Pagination from './Pagination';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function DataTable({
    endpoint,
    data: dataProp,
    columns,
    onRowSelect,
    selectedId,
    selectable = false,
    onSelectionChange,
    selectedIds = [],
    enablePagination = true,
    itemsPerPage = 20,
    emptyMessage = 'Không có dữ liệu'
}) {
    console.log('🚀🚀🚀 DataTable RELOADED - NEW VERSION 3.0 WITH ROW CLICK 🚀🚀🚀');
    console.log('📌 onRowSelect exists?', !!onRowSelect, 'selectable:', selectable);
    const [data, setData] = useState(dataProp || []);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [internalSelectedIds, setInternalSelectedIds] = useState(selectedIds);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [deletingId, setDeletingId] = useState(null);

    // Update data when dataProp changes
    useEffect(() => {
        if (dataProp !== undefined) {
            setData(Array.isArray(dataProp) ? dataProp : []);
        }
    }, [dataProp]);

    useEffect(() => {
        // Only fetch from API if endpoint is provided and no data prop is passed
        if (!endpoint || dataProp !== undefined) {
            return;
        }

        const loadData = async () => {
            setLoading(true);
            try {
                const paginatedEndpoint = enablePagination
                    ? `${endpoint}${endpoint.includes('?') ? '&' : '?'}page=${currentPage}&limit=${itemsPerPage}`
                    : endpoint;

                console.log('DataTable loading from endpoint:', paginatedEndpoint);
                const res = await apiFetch(paginatedEndpoint);
                console.log('DataTable API response:', res);
                if (res.success) {
                    // Ensure data is an array
                    const dataArray = Array.isArray(res.data) ? res.data : (res.data?.data || []);

                    // Sắp xếp: giao dịch chưa gán lên đầu
                    const sortedData = dataArray.sort((a, b) => {
                        const aHasSplits = a.transaction_splits && a.transaction_splits.length > 0;
                        const bHasSplits = b.transaction_splits && b.transaction_splits.length > 0;

                        if (aHasSplits && !bHasSplits) return 1;  // b (chưa gán) lên đầu
                        if (!aHasSplits && bHasSplits) return -1; // a (chưa gán) lên đầu
                        return 0; // giữ nguyên thứ tự
                    });

                    setData(sortedData);
                    console.log('DataTable data set (sorted):', sortedData);

                    // Update pagination info if available
                    if (res.pagination) {
                        setTotalPages(res.pagination.totalPages || 1);
                        setTotalItems(res.pagination.totalItems || res.data.length);
                    } else {
                        setTotalPages(1);
                        setTotalItems(res.data.length);
                    }
                } else {
                    console.error('DataTable API returned success: false', res);
                }
            } catch (e) {
                console.error('DataTable API error:', e);
                setError('Lỗi tải dữ liệu');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [endpoint, currentPage, itemsPerPage, enablePagination, dataProp]);

    const handleSelectAll = () => {
        const allIds = data.map(row => row.id);
        if (internalSelectedIds.length === data.length) {
            setInternalSelectedIds([]);
            onSelectionChange?.([]);
        } else {
            setInternalSelectedIds(allIds);
            onSelectionChange?.(allIds);
        }
    };

    const handleSelectRow = (id) => {
        let newSelectedIds;
        if (internalSelectedIds.includes(id)) {
            newSelectedIds = internalSelectedIds.filter(selectedId => selectedId !== id);
        } else {
            newSelectedIds = [...internalSelectedIds, id];
        }
        setInternalSelectedIds(newSelectedIds);
        onSelectionChange?.(newSelectedIds);
    };

    const handleDeleteTransaction = async (id) => {
        const result = await MySwal.fire({
            title: 'Xác nhận xoá',
            text: 'Bạn có chắc chắn muốn xoá giao dịch này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xoá',
            cancelButtonText: 'Huỷ bỏ',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
        });

        if (result.isConfirmed) {
            try {
                setDeletingId(id);
                await apiFetch(`/transactions/${id}`, {
                    method: 'DELETE'
                });

                // Remove the deleted transaction from the data
                setData(prevData => prevData.filter(item => item.id !== id));

                // Remove from selected IDs if it was selected
                if (internalSelectedIds.includes(id)) {
                    const newSelectedIds = internalSelectedIds.filter(selectedId => selectedId !== id);
                    setInternalSelectedIds(newSelectedIds);
                    onSelectionChange?.(newSelectedIds);
                }

                await MySwal.fire(
                    'Đã xoá!',
                    'Giao dịch đã được xoá thành công.',
                    'success'
                );
            } catch (error) {
                console.error('Lỗi khi xoá giao dịch:', error);
                await MySwal.fire(
                    'Lỗi!',
                    'Đã xảy ra lỗi khi xoá giao dịch.',
                    'error'
                );
            } finally {
                setDeletingId(null);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Đang tải dữ liệu...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                    <span className="text-red-600 mr-2">⚠️</span>
                    <span className="text-red-800">{error}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {selectable && (
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <input
                                        type="checkbox"
                                        checked={data.length > 0 && internalSelectedIds.length === data.length}
                                        onChange={handleSelectAll}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                </th>
                            )}
                            {columns.map(col => (
                                <th key={col.key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {col.title}
                                </th>
                            ))}
                            {!selectable && (
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thao tác
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + (selectable ? 1 : 2)} className="px-6 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center">
                                        <span className="text-4xl mb-2">📊</span>
                                        <p>{emptyMessage}</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            data.map((row, index) => (
                                <tr
                                    key={row.id}
                                    onClick={() => {
                                        console.log('🔥 ROW CLICKED! ID:', row.id);
                                        console.log('🔥 onRowSelect function exists?', !!onRowSelect);
                                        onRowSelect?.(row.id);
                                    }}
                                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${selectedId === row.id ? 'bg-blue-50' : ''
                                        } ${internalSelectedIds.includes(row.id) ? 'bg-blue-50' : ''
                                        } ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                                >
                                    {selectable && (
                                        <td className="px-6 py-4 whitespace-nowrap text-sm" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={internalSelectedIds.includes(row.id)}
                                                onChange={() => handleSelectRow(row.id)}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            />
                                        </td>
                                    )}
                                    {columns.map(col => (
                                        <td key={col.key} className="px-6 py-4 text-sm text-gray-900">
                                            {col.render ? col.render(row[col.key], row) : String(row[col.key] || '')}
                                        </td>
                                    ))}
                                    {!selectable && (
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <Button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteTransaction(row.id);
                                                }}
                                                variant="danger"
                                                size="sm"
                                                disabled={deletingId === row.id}
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                            >
                                                {deletingId === row.id ? 'Đang xoá...' : 'Xoá'}
                                            </Button>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {enablePagination && totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    totalItems={totalItems}
                    itemsPerPage={itemsPerPage}
                />
            )}
        </div>
    );
}
