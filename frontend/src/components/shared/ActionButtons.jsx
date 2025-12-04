import React from 'react';

const ActionButtons = ({
    onEdit,
    onDelete,
    onView,
    canEdit = true,
    canDelete = true,
    canView = false,
    editText = 'Sửa',
    deleteText = 'Xóa',
    viewText = 'Xem',
    size = 'sm'
}) => {
    const sizeClasses = {
        sm: 'px-2 py-1 text-xs',
        md: 'px-3 py-1.5 text-sm',
        lg: 'px-4 py-2 text-base'
    };

    const btnClass = sizeClasses[size] || sizeClasses.sm;

    return (
        <div className="flex items-center gap-2">
            {canView && onView && (
                <button
                    onClick={onView}
                    className={`${btnClass} text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition`}
                    title={viewText}
                >
                    {viewText}
                </button>
            )}

            {canEdit && onEdit && (
                <button
                    onClick={onEdit}
                    className={`${btnClass} text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded transition`}
                    title={editText}
                >
                    {editText}
                </button>
            )}

            {canDelete && onDelete && (
                <button
                    onClick={onDelete}
                    className={`${btnClass} text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition`}
                    title={deleteText}
                >
                    {deleteText}
                </button>
            )}
        </div>
    );
};

export default ActionButtons;
