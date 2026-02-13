import React, { useState, useEffect, useCallback } from 'react';
import { getStudents } from '../services/api';
import { getFeesByMonth, saveFees, updateFee, getFeeSummary } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getCurrentMonth, getMonthOptions } from '../utils/helpers';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { TableSkeleton } from '../components/ui/Skeleton';

const STATUS_OPTIONS = [
  { value: 'paid', label: 'Paid', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'unpaid', label: 'Unpaid', color: 'bg-red-100 text-red-800 border-red-200' },
  { value: 'pending', label: 'Pending', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { value: 'partial', label: 'Partial', color: 'bg-blue-100 text-blue-800 border-blue-200' },
];

export default function Fees() {
  const { success, error: showError } = useToast();
  const [month, setMonth] = useState(getCurrentMonth());
  const [students, setStudents] = useState([]);
  const [feeRecords, setFeeRecords] = useState({}); // studentId -> { _id?, status, amount, paidAmount }
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentsRes, feesRes, summaryRes] = await Promise.all([
        getStudents({ limit: 500 }),
        getFeesByMonth(month).catch(() => ({ data: { fees: [] } })),
        getFeeSummary(month).catch(() => ({ data: null })),
      ]);
      const studentList = studentsRes.data.students || [];
      setStudents(studentList);
      setSummary(summaryRes.data);

      const byStudent = {};
      (feesRes.data.fees || []).forEach((f) => {
        const sid = f.studentId?._id || f.studentId;
        if (sid) byStudent[sid] = { _id: f._id, status: f.status, amount: f.amount ?? 0, paidAmount: f.paidAmount ?? 0 };
      });
      studentList.forEach((s) => {
        if (!byStudent[s._id]) byStudent[s._id] = { status: 'pending', amount: 0, paidAmount: 0 };
      });
      setFeeRecords(byStudent);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [month, showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateFeeRecord = (studentId, field, value) => {
    setFeeRecords((prev) => {
      const current = prev[studentId] || { status: 'pending', amount: 0, paidAmount: 0 };
      const updated = { ...current, [field]: value };
      
      // Auto-update status based on amount and paidAmount
      if (field === 'amount' || field === 'paidAmount') {
        const amount = field === 'amount' ? Number(value) : current.amount;
        const paidAmount = field === 'paidAmount' ? Number(value) : current.paidAmount;
        
        if (paidAmount <= 0) {
          updated.status = 'unpaid';
        } else if (paidAmount >= amount && amount > 0) {
          updated.status = 'paid';
        } else if (paidAmount > 0 && paidAmount < amount) {
          updated.status = 'partial';
        } else {
          updated.status = 'pending';
        }
      }
      
      return { ...prev, [studentId]: updated };
    });
  };

  const handleSaveAll = async () => {
    setSubmitLoading(true);
    try {
      const fees = students.map((s) => {
        const r = feeRecords[s._id] || {};
        return {
          studentId: s._id,
          status: r.status || 'pending',
          amount: Number(r.amount) || 0,
          paidAmount: Number(r.paidAmount) || 0,
        };
      });
      await saveFees({ month, fees });
      success('Fee records saved successfully');
      loadData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to save fees');
    } finally {
      setSubmitLoading(false);
    }
  };

  const monthOptions = getMonthOptions();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fee Records</h1>
          <p className="text-sm text-gray-500 mt-1">Manage student fee payments and track collections</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full sm:w-48">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white shadow-sm hover:shadow-md"
            >
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button onClick={handleSaveAll} loading={submitLoading} size="lg" className="w-full sm:w-auto shadow-md hover:shadow-lg">
              Save All Fees
            </Button>
          </div>
        </div>
      </div>

      {summary && (
        <Card title="Fee Summary" className="shadow-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div className="text-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-gray-50 to-white border border-gray-100">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Amount</p>
              <p className="text-3xl font-bold text-gray-900">₹{summary.totalAmount?.toLocaleString('en-IN') ?? 0}</p>
            </div>
            <div className="text-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-green-50 to-white border border-green-100">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Collected</p>
              <p className="text-3xl font-bold text-green-600">₹{summary.totalPaid?.toLocaleString('en-IN') ?? 0}</p>
            </div>
            <div className="text-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-red-50 to-white border border-red-100">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Pending</p>
              <p className="text-3xl font-bold text-red-600">₹{summary.pendingAmount?.toLocaleString('en-IN') ?? 0}</p>
            </div>
            <div className="text-center space-y-2 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-white border border-blue-100">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Collection %</p>
              <p className="text-3xl font-bold text-primary-600">{summary.collectionPercentage ?? 0}%</p>
            </div>
          </div>
        </Card>
      )}

      <Card title={`Fee Management – ${month}`} className="shadow-md">
        {loading ? (
          <TableSkeleton rows={8} cols={6} />
        ) : students.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center text-2xl">
              💰
            </div>
            <p className="text-gray-600 text-lg font-semibold">No students found.</p>
            <p className="text-sm text-gray-400 mt-2">Add students first to manage fees.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-200 bg-gray-50/50">
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Roll No</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Class</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Fee Amount (₹)</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Paid Amount (₹)</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map((s) => {
                    const r = feeRecords[s._id] || { status: 'pending', amount: 0, paidAmount: 0 };
                    const status = r.status || 'pending';
                    const opt = STATUS_OPTIONS.find((o) => o.value === status) || STATUS_OPTIONS[2];
                    const remaining = Math.max(0, (r.amount || 0) - (r.paidAmount || 0));
                    return (
                      <tr key={s._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4 text-center font-semibold text-gray-900">{s.rollNo}</td>
                        <td className="py-4 px-4 text-gray-700 font-medium">{s.name}</td>
                        <td className="py-4 px-4 text-center text-gray-600">{s.className || '–'}</td>
                        <td className="py-4 px-4">
                          <div className="flex justify-center">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={r.amount || ''}
                              onChange={(e) => updateFeeRecord(s._id, 'amount', e.target.value)}
                              placeholder="0.00"
                              className="w-36 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-center focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white shadow-sm hover:shadow-md"
                            />
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-col items-center space-y-1.5">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              max={r.amount || undefined}
                              value={r.paidAmount || ''}
                              onChange={(e) => updateFeeRecord(s._id, 'paidAmount', e.target.value)}
                              placeholder="0.00"
                              className="w-36 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-center focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all bg-white shadow-sm hover:shadow-md"
                            />
                            {remaining > 0 && (
                              <p className="text-xs text-gray-500 font-medium">Remaining: ₹{remaining.toLocaleString('en-IN')}</p>
                            )}
                            {remaining === 0 && r.amount > 0 && (
                              <p className="text-xs text-green-600 font-medium">✓ Fully Paid</p>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex justify-center">
                            <select
                              value={status}
                              onChange={(e) => updateFeeRecord(s._id, 'status', e.target.value)}
                              className={`rounded-lg px-4 py-2 text-sm font-semibold border-2 transition-all cursor-pointer shadow-sm hover:shadow-md ${opt.color}`}
                            >
                              {STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet cards */}
            <div className="lg:hidden space-y-4">
              {students.map((s) => {
                const r = feeRecords[s._id] || { status: 'pending', amount: 0, paidAmount: 0 };
                const status = r.status || 'pending';
                const opt = STATUS_OPTIONS.find((o) => o.value === status) || STATUS_OPTIONS[2];
                const remaining = Math.max(0, (r.amount || 0) - (r.paidAmount || 0));
                return (
                  <div key={s._id} className="border border-gray-200 rounded-xl p-5 space-y-4 bg-white hover:shadow-lg transition-all shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{s.name}</p>
                        <p className="text-sm text-gray-500 mt-1">Roll No: {s.rollNo} · Class: {s.className || '–'}</p>
                      </div>
                      <select
                        value={status}
                        onChange={(e) => updateFeeRecord(s._id, 'status', e.target.value)}
                        className={`rounded-lg px-3 py-2 text-sm font-semibold border-2 shadow-sm ${opt.color}`}
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Fee Amount (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={r.amount || ''}
                          onChange={(e) => updateFeeRecord(s._id, 'amount', e.target.value)}
                          placeholder="0.00"
                          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-center focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 shadow-sm bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Paid Amount (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          max={r.amount || undefined}
                          value={r.paidAmount || ''}
                          onChange={(e) => updateFeeRecord(s._id, 'paidAmount', e.target.value)}
                          placeholder="0.00"
                          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-center focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 shadow-sm bg-white"
                        />
                        {remaining > 0 && (
                          <p className="text-xs text-gray-600 mt-2 font-medium text-center">Remaining: ₹{remaining.toLocaleString('en-IN')}</p>
                        )}
                        {remaining === 0 && r.amount > 0 && (
                          <p className="text-xs text-green-600 mt-2 font-semibold text-center">✓ Fully Paid</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
