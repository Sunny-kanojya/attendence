import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { parentVerifyToken, getParentAttendance, getParentFees } from '../services/api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { getCurrentMonth } from '../utils/helpers';

export default function ParentDashboard() {
  const [parent, setParent] = useState(null);
  const [children, setChildren] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [feeData, setFeeData] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const navigate = useNavigate();
  const { error: showError } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('parentToken');
      if (!token) {
        navigate('/parent');
        return;
      }

      const res = await parentVerifyToken();
      setParent(res.data.parent);
      setChildren(res.data.parent.children || []);

      // Fetch attendance and fee data for each child
      if (res.data.parent.children && res.data.parent.children.length > 0) {
        const attendancePromises = res.data.parent.children.map(child =>
          getParentAttendance(child._id, selectedMonth).catch(() => ({ data: null }))
        );
        const feePromises = res.data.parent.children.map((child) =>
          getParentFees(child._id, selectedMonth).catch(() => ({ data: null }))
        );

        const [attendanceResults, feeResults] = await Promise.all([
          Promise.all(attendancePromises),
          Promise.all(feePromises)
        ]);

        const attendanceMap = {};
        const feeMap = {};
        
        res.data.parent.children.forEach((child, index) => {
          attendanceMap[child._id] = attendanceResults[index]?.data;
          feeMap[child._id] = feeResults[index]?.data;
        });

        setAttendanceData(attendanceMap);
        setFeeData(feeMap);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load data');
      localStorage.removeItem('parentToken');
      localStorage.removeItem('parent');
      navigate('/parent');
    } finally {
      setLoading(false);
    }
  }, [navigate, showError, selectedMonth]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogout = () => {
    localStorage.removeItem('parentToken');
    localStorage.removeItem('parent');
    navigate('/parent');
  };

  const generateMonthOptions = () => {
    const options = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toISOString().slice(0, 7);
      options.push({ value: month, label: month });
    }
    return options;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Parent Portal</h1>
              <p className="text-sm text-gray-600">Welcome, {parent?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <label htmlFor="month-select" className="block text-sm font-medium text-gray-700">Select Month</label>
                <select
                  id="month-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  {generateMonthOptions().map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={handleLogout} variant="secondary">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600">No children linked to your account.</p>
              <p className="text-sm text-gray-500 mt-2">
                Please contact school administration to link your children.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-8">
            {children.map((child) => (
              <Card key={child._id} title={child.name}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Student Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Information</h3>
                    <div className="space-y-2">
                      <p><span className="font-medium">Name:</span> {child.name}</p>
                      <p><span className="font-medium">Roll No:</span> {child.rollNo}</p>
                      <p><span className="font-medium">Class:</span> {child.className || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Attendance Summary */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Attendance Summary - {selectedMonth}
                    </h3>
                    {attendanceData[child._id] ? (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Working Days</p>
                          <p className="font-semibold text-gray-900">
                            {attendanceData[child._id].totalWorkingDays || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Present</p>
                          <p className="font-semibold text-green-600">
                            {attendanceData[child._id].totalPresent || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Absent</p>
                          <p className="font-semibold text-red-600">
                            {attendanceData[child._id].totalAbsent || 0}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Attendance %</p>
                          <p className="font-semibold text-gray-900">
                            {attendanceData[child._id].percentage || 0}%
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500">No attendance data available</p>
                    )}
                  </div>
                </div>

                {/* Fee Summary */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Fee Summary - {selectedMonth}
                  </h3>
                  {feeData[child._id] ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Total Fee</p>
                        <p className="font-semibold text-gray-900">
                          ${feeData[child._id].amount || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Paid</p>
                        <p className="font-semibold text-green-600">
                          ${feeData[child._id].paidAmount || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Pending</p>
                        <p className="font-semibold text-yellow-600">
                          ${feeData[child._id].pendingAmount || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Status</p>
                        <p className={`font-semibold ${
                          feeData[child._id].status === 'paid' ? 'text-green-600' :
                          feeData[child._id].status === 'partial' ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {feeData[child._id].status || 'pending'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">No fee data available</p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
