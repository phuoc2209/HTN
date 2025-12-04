import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const KnowledgeBase = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({ title: '', content: '', solution_steps: '', category: '', tags: [] });

    useEffect(() => {
        fetchArticles();
    }, [searchTerm]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const response = await api.get('/it-support/knowledge-base', {
                params: { search: searchTerm }
            });
            setArticles(response.data.articles || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedArticle(null);
        setEditMode(true);
        setFormData({ title: '', content: '', solution_steps: '', category: '', tags: [] });
        setShowModal(true);
    };

    const handleView = (article) => {
        setSelectedArticle(article);
        setEditMode(false);
        setShowModal(true);
    };

    const handleEdit = (article, e) => {
        e.stopPropagation();
        setSelectedArticle(article);
        setEditMode(true);
        setFormData({
            title: article.title || '',
            content: article.content || '',
            solution_steps: article.solution_steps || '',
            category: article.category || '',
            tags: article.tags || []
        });
        setShowModal(true);
    };

    const handleDelete = async (articleId, e) => {
        e.stopPropagation();
        if (!confirm('Bạn có chắc muốn xóa bài viết này?')) return;

        try {
            await api.delete(`/it-support/knowledge-base/${articleId}`);
            alert('Đã xóa bài viết thành công!');
            fetchArticles();
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể xóa bài viết');
        }
    };

    const handleSave = async () => {
        try {
            if (selectedArticle) {
                await api.put(`/it-support/knowledge-base/${selectedArticle.id}`, formData);
                alert('Đã cập nhật bài viết thành công!');
            } else {
                await api.post('/it-support/knowledge-base', formData);
                alert('Đã tạo bài viết thành công!');
            }
            setShowModal(false);
            fetchArticles();
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể lưu bài viết');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span>📚</span>
                    Knowledge Base
                </h1>
                <p className="text-gray-600 mt-1">Kho kiến thức và câu hỏi thường gặp</p>
            </div>

            {/* Search & Actions */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[300px]">
                        <input
                            type="text"
                            placeholder="🔍 Tìm kiếm bài viết..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={handleCreate}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                    >
                        <span>➕</span>
                        Tạo bài viết mới
                    </button>
                </div>
            </div>

            {/* Articles Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {articles.map(article => (
                        <div
                            key={article.id}
                            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 relative group"
                        >
                            {/* Action Buttons */}
                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => handleEdit(article, e)}
                                    className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                                    title="Chỉnh sửa"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={(e) => handleDelete(article.id, e)}
                                    className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                                    title="Xóa"
                                >
                                    🗑️
                                </button>
                            </div>

                            {/* Card Content */}
                            <div onClick={() => handleView(article)} className="cursor-pointer">
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-lg font-semibold text-gray-800 line-clamp-2 pr-16">{article.title}</h3>
                                    <span className="text-2xl">💡</span>
                                </div>
                                <p className="text-gray-600 text-sm line-clamp-3 mb-4">{article.content}</p>
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <span>👁️</span>
                                        {article.view_count || 0} lượt xem
                                    </span>
                                    {article.category && (
                                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                                            {article.category}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {articles.length === 0 && !loading && (
                <div className="text-center py-12">
                    <div className="text-6xl mb-4">📚</div>
                    <p className="text-gray-500 text-lg">Chưa có bài viết nào</p>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">
                                    {editMode ? (selectedArticle ? '✏️ Chỉnh sửa bài viết' : '➕ Tạo bài viết mới') : '📖 Chi tiết bài viết'}
                                </h3>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {editMode ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Tiêu đề <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="Nhập tiêu đề bài viết"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Nội dung <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            placeholder="Nhập nội dung chi tiết..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                            rows="6"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Hướng dẫn giải quyết
                                        </label>
                                        <textarea
                                            value={formData.solution_steps}
                                            onChange={(e) => setFormData({ ...formData, solution_steps: e.target.value })}
                                            placeholder="Các bước xử lý..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                            rows="4"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Danh mục
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="Ví dụ: Windows, Network, Hardware..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-2xl font-bold text-gray-900 mb-4">{selectedArticle?.title}</h4>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold text-gray-700 mb-2">📄 Nội dung:</h5>
                                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                            <p className="text-gray-700 whitespace-pre-wrap">{selectedArticle?.content}</p>
                                        </div>
                                    </div>
                                    {selectedArticle?.solution_steps && (
                                        <div>
                                            <h5 className="font-semibold text-gray-700 mb-2">✅ Hướng dẫn giải quyết:</h5>
                                            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                                <p className="text-gray-700 whitespace-pre-wrap">{selectedArticle.solution_steps}</p>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-4 text-sm text-gray-500 pt-4 border-t border-gray-200">
                                        <span>👤 Tác giả: {selectedArticle?.author?.name || 'N/A'}</span>
                                        <span>•</span>
                                        <span>📅 {new Date(selectedArticle?.created_at).toLocaleDateString('vi-VN')}</span>
                                        {selectedArticle?.category && (
                                            <>
                                                <span>•</span>
                                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                                    {selectedArticle.category}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="border-t border-gray-200 px-6 py-4">
                            <div className="flex gap-3">
                                {editMode ? (
                                    <>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                        >
                                            💾 Lưu
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => setEditMode(true)}
                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                        >
                                            ✏️ Chỉnh sửa
                                        </button>
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                        >
                                            Đóng
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KnowledgeBase;
