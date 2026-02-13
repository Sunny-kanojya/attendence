import React, { useState, useEffect } from 'react';
import { getAttendanceOverall, getFeeSummary } from '../services/api';
import { getCurrentMonth, getMonthOptions, exportToCSV, downloadBlob } from '../utils/helpers';
import { getFeesByMonth } from '../services/api';
import { getAttendanceByMonth } from '../services/api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function Reports() {
  const { success, error: showError } = useToast();
  const [month, setMonth] = useState(getCurrentMonth());
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [feeSummary, setFeeSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getAttendanceOverall(month).then((r) => r.data).catch(() => null),
      getFeeSummary(month).then((r) => r.data).catch(() => null),
    ]).then(([att, fee]) => {
      setAttendanceStats(att);
      setFeeSummary(fee);
    }).finally(() => setLoading(false));
  }, [month]);

  const monthOptions = getMonthOptions();

  const exportAttendanceCSV = async () => {
    try {
      const { data } = await getAttendanceByMonth(month);
      const records = data.attendance || [];
      const rows = records.map((r) => {
        const student = r.studentId || {};
        return {
          rollNo: student.rollNo,
          name: student.name,
          className: student.className,
          totalWorkingDays: r.totalWorkingDays,
          totalPresent: r.totalPresent,
          totalAbsent: (r.totalWorkingDays || 0) - (r.totalPresent || 0),
          percentage: r.totalWorkingDays
            ? Math.round(((r.totalPresent || 0) / r.totalWorkingDays) * 100)
            : 0,
        };
      });
      const csv = exportToCSV(rows, [
        { key: 'rollNo', label: 'Roll No' },
        { key: 'name', label: 'Name' },
        { key: 'className', label: 'Class' },
        { key: 'totalWorkingDays', label: 'Working Days' },
        { key: 'totalPresent', label: 'Present' },
        { key: 'totalAbsent', label: 'Absent' },
        { key: 'percentage', label: 'Percentage' },
      ]);
      downloadBlob(csv, `attendance-${month}.csv`);
      success('Attendance exported to CSV');
    } catch (err) {
      showError(err.response?.data?.message || 'Export failed');
    }
  };

  const exportFeesCSV = async () => {
    try {
      const { data } = await getFeesByMonth(month);
      const records = data.fees || [];
      const rows = records.map((r) => {
        const student = r.studentId || {};
        return {
          rollNo: student.rollNo,
          name: student.name,
          className: student.className,
          status: r.status,
          amount: r.amount,
          paidAmount: r.paidAmount,
        };
      });
      const csv = exportToCSV(rows, [
        { key: 'rollNo', label: 'Roll No' },
        { key: 'name', label: 'Name' },
        { key: 'className', label: 'Class' },
        { key: 'status', label: 'Status' },
        { key: 'amount', label: 'Amount' },
        { key: 'paidAmount', label: 'Paid' },
      ]);
      downloadBlob(csv, `fees-${month}.csv`);
      success('Fees exported to CSV');
    } catch (err) {
      showError(err.response?.data?.message || 'Export failed');
    }
  };

  const handlePrint = () => window.print();

  if (loading && !attendanceStats && !feeSummary) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Reports</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 rounded-xl" />
          <div className="h-32 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <div className="flex flex-wrap gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <Button variant="secondary" size="sm" onClick={exportAttendanceCSV}>Export Attendance CSV</Button>
          <Button variant="secondary" size="sm" onClick={exportFeesCSV}>Export Fees CSV</Button>
          <Button variant="secondary" size="sm" onClick={handlePrint}>Print</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={`Attendance Summary – ${month}`}>
          {attendanceStats ? (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Working Days</p>
                  <p className="text-xl font-bold text-gray-900">{attendanceStats.totalWorkingDays}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average %</p>
                  <p className="text-xl font-bold text-primary-600">{attendanceStats.averagePercentage}%</p>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ width: `${attendanceStats.averagePercentage || 0}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Total Present: {attendanceStats.totalPresent} · Absent: {attendanceStats.totalAbsent}
              </p>
            </>
          ) : (
            <p className="text-gray-500">No attendance data for this month.</p>
          )}
        </Card>

        <Card title={`Fee Collection – ${month}`}>
          {feeSummary ? (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Collected</p>
                  <p className="text-xl font-bold text-green-600">₹{feeSummary.totalPaid?.toLocaleString() ?? 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Collection %</p>
                  <p className="text-xl font-bold text-primary-600">{feeSummary.collectionPercentage}%</p>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${feeSummary.collectionPercentage || 0}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Total: ₹{feeSummary.totalAmount?.toLocaleString() ?? 0} · Pending: ₹{feeSummary.pendingAmount?.toLocaleString() ?? 0}
              </p>
            </>
          ) : (
            <p className="text-gray-500">No fee data for this month.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
