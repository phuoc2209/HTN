export default function Table({ children, className = '' }) {
    return (
        <div className={`overflow-x-auto ${className}`}>
            <table className="min-w-full divide-y divide-gray-200">
                {children}
            </table>
        </div>
    );
}

export function TableHeader({ children, className = '' }) {
    return (
        <thead className={`bg-gray-50 ${className}`}>
            {children}
        </thead>
    );
}

export function TableBody({ children, className = '' }) {
    return (
        <tbody className={`bg-white divide-y divide-gray-200 ${className}`}>
            {children}
        </tbody>
    );
}

export function TableRow({ children, className = '', onClick, selected = false }) {
    const baseClasses = 'hover:bg-gray-50 transition-colors';
    const selectedClasses = selected ? 'bg-blue-50' : '';
    const clickableClasses = onClick ? 'cursor-pointer' : '';
    const classes = `${baseClasses} ${selectedClasses} ${clickableClasses} ${className}`;

    return (
        <tr className={classes} onClick={onClick}>
            {children}
        </tr>
    );
}

export function TableCell({ children, className = '', header = false }) {
    const baseClasses = 'px-6 py-4 whitespace-nowrap text-sm';
    const textClasses = header ? 'font-medium text-gray-900' : 'text-gray-900';
    const classes = `${baseClasses} ${textClasses} ${className}`;

    return (
        <td className={classes}>
            {children}
        </td>
    );
}

export function TableHeaderCell({ children, className = '' }) {
    return (
        <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${className}`}>
            {children}
        </th>
    );
}









