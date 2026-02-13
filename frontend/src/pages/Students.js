import React, { useState, useEffect, useCallback } from 'react';
import { getStudents, addStudent, updateStudent, deleteStudent, getParentForStudent, createOrUpdateParentForStudent } from '../services/api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { TableSkeleton } from '../components/ui/Skeleton';

export default function Students() {
  const { success, error: showError } = useToast();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [modal, setModal] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [form, setForm] = useState({ name: '', rollNo: '', className: '', parentContact: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchList = useCallback(async (page = 1, searchQuery = search) => {
    setLoading(true);
    try {
      const res = await getStudents({ page, limit: pagination.limit, search: searchQuery });
      setList(res.data.students || []);
      setPagination((p) => ({ ...p, ...res.data.pagination, page }));
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  }, [search, pagination.limit, showError]);

  useEffect(() => {
    const timeoutId = setTimeout(() => fetchList(1), 300);
    return () => clearTimeout(timeoutId);
  }, [fetchList]);

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.rollNo.trim()) errors.rollNo = 'Roll number is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setForm({ name: '', rollNo: '', className: '', parentContact: '' });
    setFormErrors({});
  };

  const openAdd = () => {
    resetForm();
    setSelectedStudent(null);
    setModal('add');
  };

  const openEdit = (student) => {
    setForm({
      name: student.name,
      rollNo: student.rollNo,
      className: student.className || '',
      parentContact: student.parentContact || '',
    });
    setSelectedStudent(student);
    setModal('edit');
  };

  const openDelete = (student) => {
    setSelectedStudent(student);
    setModal('delete');
  };

  const openParentModal = async (student) => {
    setSelectedStudent(student);
    setModal('parent');
    
    // Load existing parent data if available
    try {
      const res = await getParentForStudent(student._id);
      if (res.data.parent) {
        setForm({
          ...form,
          parentEmail: res.data.parent.email,
          parentName: res.data.parent.name,
          parentPassword: '',
        });
      } else {
        setForm({
          ...form,
          parentEmail: '',
          parentName: '',
          parentPassword: '',
        });
      }
    } catch (err) {
      // Parent not found, set empty form
      setForm({
        ...form,
        parentEmail: '',
        parentName: '',
        parentPassword: '',
      });
    }
  };

  const closeModal = () => {
    setModal(null);
    setSelectedStudent(null);
    resetForm();
  };

  const handleAdd = async () => {
    if (!validateForm()) return;
    setSubmitLoading(true);
    try {
      await addStudent(form);
      success('Student added successfully');
      closeModal();
      fetchList(pagination.page);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add student';
      setFormErrors({ form: msg });
      showError(msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!validateForm() || !selectedStudent) return;
    setSubmitLoading(true);
    try {
      await updateStudent(selectedStudent._id, form);
      success('Student updated successfully');
      closeModal();
      fetchList(pagination.page);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update student');
      setFormErrors({ form: err.response?.data?.message });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateParentCredentials = async () => {
    if (!selectedStudent || !form.parentEmail || !form.parentName) {
      showError('Parent email and name are required');
      return;
    }

    setSubmitLoading(true);
    try {
      await createOrUpdateParentForStudent(selectedStudent._id, {
        email: form.parentEmail,
        name: form.parentName,
        password: form.parentPassword || undefined,
      });
      success('Parent credentials updated successfully');
      setForm({ ...form, parentEmail: '', parentName: '', parentPassword: '' });
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update parent credentials');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;
    setSubmitLoading(true);
    try {
      await deleteStudent(selectedStudent._id);
      success('Student deleted successfully');
      closeModal();
      fetchList(pagination.page);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete student');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Students</h1>
        <Button onClick={openAdd} size="lg">Add Student</Button>
      </div>

      <Card>
        <div className="mb-6">
          <input
            type="search"
            placeholder="Search by name, roll no, or class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white"
            aria-label="Search students"
          />
        </div>

        {loading ? (
          <TableSkeleton rows={8} cols={4} />
        ) : list.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">No students found.</p>
            <p className="text-sm mt-1">Add a student to get started.</p>
            <Button className="mt-4" onClick={openAdd}>Add Student</Button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto -mx-4 px-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Roll No</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Class</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Parent Contact</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {list.map((s) => (
                    <tr key={s._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-4 font-medium text-gray-900">{s.rollNo}</td>
                      <td className="py-4 px-4 text-gray-700">{s.name}</td>
                      <td className="py-4 px-4 text-gray-600">{s.className || '–'}</td>
                      <td className="py-4 px-4 text-gray-600">{s.parentContact || '–'}</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => openDelete(s)}
                            className="text-red-600 hover:text-red-700 font-medium transition-colors"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => openParentModal(s)}
                            className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                          >
                            Parent Login
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {list.map((s) => (
                <div key={s._id} className="border border-gray-200 rounded-xl p-4 bg-white hover:shadow-md transition-shadow">
                  <p className="font-semibold text-gray-900">{s.name}</p>
                  <p className="text-sm text-gray-500 mt-1">Roll No: {s.rollNo} · {s.className || '–'}</p>
                  {s.parentContact && (
                    <p className="text-xs text-gray-400 mt-1">Contact: {s.parentContact}</p>
                  )}
                  <div className="mt-4 flex gap-2 flex-wrap">
                    <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => openDelete(s)}>Delete</Button>
                    <Button size="sm" variant="primary" onClick={() => openParentModal(s)}>Parent Login</Button>
                  </div>
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={pagination.page <= 1}
                    onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        open={modal === 'add' || modal === 'edit'}
        onClose={closeModal}
        title={modal === 'add' ? 'Add Student' : 'Edit Student'}
      >
        {formErrors.form && (
          <p className="text-sm text-red-600 mb-3" role="alert">{formErrors.form}</p>
        )}
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
            required
          />
          <Input
            label="Roll Number"
            value={form.rollNo}
            onChange={(e) => setForm((f) => ({ ...f, rollNo: e.target.value }))}
            error={formErrors.rollNo}
            disabled={modal === 'edit'}
          />
          <Input
            label="Class / Division"
            value={form.className}
            onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
          />
          <Input
            label="Parent Contact (optional)"
            value={form.parentContact}
            onChange={(e) => setForm((f) => ({ ...f, parentContact: e.target.value }))}
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" onClick={closeModal}>Cancel</Button>
            {modal === 'add' ? (
              <Button onClick={handleAdd} loading={submitLoading}>Add</Button>
            ) : (
              <Button onClick={handleEdit} loading={submitLoading}>Save</Button>
            )}
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={modal === 'delete'} onClose={closeModal} title="Delete Student">
        <p className="text-gray-600 mb-4">
          Are you sure you want to delete <strong>{selectedStudent?.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={submitLoading}>Delete</Button>
        </div>
      </Modal>

      {/* Parent Login Modal */}
      <Modal open={modal === 'parent'} onClose={closeModal} title="Parent Login Management">
        {selectedStudent && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-700">Student</p>
              <p className="text-gray-900">{selectedStudent.name} ({selectedStudent.rollNo})</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Parent Portal URL</p>
              <p className="text-gray-900 break-all">http://localhost:3000/parent</p>
            </div>
            
            {/* Parent Credential Form */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">Parent Credentials</p>
              <Input
                label="Parent Email"
                type="email"
                placeholder="parent@example.com"
                value={form.parentEmail || ''}
                onChange={(e) => setForm((f) => ({ ...f, parentEmail: e.target.value }))}
              />
              <Input
                label="Parent Name"
                placeholder="Parent Name"
                value={form.parentName || ''}
                onChange={(e) => setForm((f) => ({ ...f, parentName: e.target.value }))}
              />
              <Input
                label="Password (leave blank to keep current)"
                type="password"
                placeholder="Enter new password or leave blank"
                value={form.parentPassword || ''}
                onChange={(e) => setForm((f) => ({ ...f, parentPassword: e.target.value }))}
              />
              <Button 
                onClick={handleUpdateParentCredentials} 
                loading={submitLoading}
                className="w-full"
              >
                Update Parent Credentials
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                Update the parent credentials above. Parents can use these credentials to log in to the parent portal and view attendance and fee information.
              </p>
            </div>
          </div>
        )}
        <div className="flex gap-2 justify-end mt-4">
          <Button onClick={closeModal}>Close</Button>
        </div>
      </Modal>
    </div>
  );
}
