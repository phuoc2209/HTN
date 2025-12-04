import { useAttendance } from '../../hooks/useAttendance';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const Compliance = () => {
    const { complianceViolations, resolveViolation, loading } = useAttendance();
    const [violations, setViolations] = useState([]);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingViolation, setEditingViolation] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        setViolations(complianceViolations);
    }, [complianceViolations]);

    const handleResolve = async (violationId) => {
        try {
            await resolveViolation(violationId);
            setViolations(prev =>
                prev.map(v =>
                    v.id === violationId ? { ...v, isResolved: true } : v
                )
            );
        } catch (error) {
            console.error('Lỗi giải quyết vi phạm:', error);
        }
    };

    const handleDismiss = async (violationId) => {
        try {
            // Logic để bỏ qua vi phạm
            setViolations(prev => prev.filter(v => v.id !== violationId));
        } catch (error) {
            console.error('Lỗi bỏ qua vi phạm:', error);
        }
    };

    const handleEdit = (violation) => {
        setEditingViolation(violation);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            // Update violation via API
            setShowEditModal(false);
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Lỗi cập nhật:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            setViolations(prev => prev.filter(v => v.id !== deletingId));
            setShowDeleteModal(false);
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Lỗi xóa:', error);
            alert('Lỗi xóa!');
        }
    };

    const violationFields = [
        { name: 'violationType', label: 'Loại vi phạm', type: 'text', required: true },
        {
            name: 'severity', label: 'Mức độ', type: 'select', options: [
                { value: 'low', label: 'Thấp' },
                { value: 'medium', label: 'Trung bình' },
                { value: 'high', label: 'Cao' }
            ]
        },
        { name: 'description', label: 'Mô tả', type: 'textarea', fullWidth: true }
    ];

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Tuân thủ lao động</h1>

                <ComplianceAlert
                    violations={violations}
                    onResolve={handleResolve}
                    onDismiss={handleDismiss}
                />
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa vi phạm"
                data={editingViolation}
                fields={violationFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa vi phạm"
                message="Bạn có chắc chắn muốn xóa vi phạm này?"
            />
        </div>
    );
};

export default Compliance;
















