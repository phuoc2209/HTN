import { useState } from 'react';
import Button from './UI/Button';

export default function FileUpload({ onFileSelect, accept = "*", multiple = false, disabled = false }) {
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const files = multiple ? e.dataTransfer.files : [e.dataTransfer.files[0]];
            onFileSelect(files);
        }
    };

    const handleChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const files = multiple ? e.target.files : [e.target.files[0]];
            onFileSelect(files);
        }
    };

    return (
        <div
            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
        >
            <input
                type="file"
                accept={accept}
                multiple={multiple}
                onChange={handleChange}
                disabled={disabled}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="space-y-2">
                <div className="text-4xl">📁</div>
                <div className="text-sm text-gray-600">
                    {dragActive ? 'Thả file vào đây' : 'Kéo thả file hoặc click để chọn'}
                </div>
                <div className="text-xs text-gray-500">
                    {accept !== "*" && `Chấp nhận: ${accept}`}
                </div>
            </div>
        </div>
    );
}
