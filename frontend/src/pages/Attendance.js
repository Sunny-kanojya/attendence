import React, { useState, useEffect, useCallback } from 'react';
import { getStudents } from '../services/api';
import { getAttendanceByMonth, saveAttendance, getAttendanceOverall } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getCurrentMonth, getMonthOptions, getDaysInMonth } from '../utils/helpers';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { TableSkeleton } from '../components/ui/Skeleton';

export default function Attendance() {
  const { success, error: showError } = useToast();
  const [month, setMonth] = useState(getCurrentMonth());
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({}); // studentId -> { day -> status }
  const [workingDays, setWorkingDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const daysInMonth = getDaysInMonth(month);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentsRes, attendanceRes, overallRes] = await Promise.all([
        getStudents({ limit: 500 }),
        getAttendanceByMonth(month).catch(() => ({ data: { attendance: [] } })),
        getAttendanceOverall(month).catch(() => ({ data: null })),
      ]);
      const studentList = studentsRes.data.students || [];
      setStudents(studentList);
      setSummary(overallRes.data);

      const byStudent = {};
      (attendanceRes.data.attendance || []).forEach((rec) => {
        const sid = rec.studentId?._id || rec.studentId;
        if (!sid) return;
        const dayMap = {};
        (rec.attendance || []).forEach((a) => { dayMap[a.day] = a.status; });
        byStudent[sid] = dayMap;
      });
      studentList.forEach((s) => {
        if (!byStudent[s._id]) byStudent[s._id] = {};
      });
      setAttendanceRecords(byStudent);
      const firstRec = attendanceRes.data.attendance?.[0];
      setWorkingDays(firstRec?.totalWorkingDays ?? daysInMonth.length);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [month, showError, daysInMonth.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setDay = (studentId, day, status) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [day]: status,
      },
    }));
  };

  const handleSubmit = async () => {
    setSubmitLoading(true);
    try {
      const records = students.map((s) => ({
        studentId: s._id,
        attendance: daysInMonth.map((day) => ({
          day,
          status: attendanceRecords[s._id]?.[day] || 'absent',
        })),
      }));
      await saveAttendance({
        month,
        totalWorkingDays: workingDays,
        records,
      });
      success('Attendance saved successfully');
      loadData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSubmitLoading(false);
    }
  };

  const monthOptions = getMonthOptions();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Attendance</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 flex-wrap">
        <div className="w-full sm:w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-32">
          <label className="block text-sm font-medium text-gray-700 mb-1">Working Days</label>
          <input
            type="number"
            min={1}
            max={31}
            value={workingDays}
            onChange={(e) => setWorkingDays(Number(e.target.value) || 0)}
            className="block w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div className="flex items-end">
          <Button onClick={handleSubmit} loading={submitLoading}>Save Attendance</Button>
        </div>
      </div>

      {summary && (
        <Card title="Summary" className="mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Working Days</p>
              <p className="font-semibold text-gray-900">{summary.totalWorkingDays}</p>
            </div>
            <div>
              <p className="text-gray-500">Total Present</p>
              <p className="font-semibold text-green-600">{summary.totalPresent}</p>
            </div>
            <div>
              <p className="text-gray-500">Total Absent</p>
              <p className="font-semibold text-red-600">{summary.totalAbsent}</p>
            </div>
            <div>
              <p className="text-gray-500">Avg %</p>
              <p className="font-semibold text-gray-900">{summary.averagePercentage}%</p>
            </div>
          </div>
        </Card>
      )}

      <Card title={`Attendance grid – ${month}`}>
        {loading ? (
          <TableSkeleton rows={5} cols={8} />
        ) : students.length === 0 ? (
          <p className="text-gray-500 py-8 text-center">No students. Add students first.</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 border-b border-gray-200 sticky left-0 bg-white z-10">Student</th>
                    {daysInMonth.map((d) => (
                      <th key={d} className="p-1 border-b border-gray-200 text-center w-10 font-normal text-gray-600">
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id} className="border-b border-gray-100">
                      <td className="p-2 sticky left-0 bg-white border-r border-gray-100 whitespace-nowrap font-medium">
                        {s.rollNo} – {s.name}
                      </td>
                      {daysInMonth.map((day) => {
                        const status = attendanceRecords[s._id]?.[day] || 'absent';
                        return (
                          <td key={day} className="p-0">
                            <button
                              type="button"
                              onClick={() => setDay(s._id, day, status === 'present' ? 'absent' : 'present')}
                              className={`w-8 h-8 block mx-auto rounded border-2 transition-colors ${
                                status === 'present'
                                  ? 'bg-green-500 border-green-600'
                                  : 'bg-gray-100 border-gray-300 hover:border-gray-400'
                              }`}
                              title={`Day ${day}: ${status}`}
                              aria-label={`Day ${day} ${status}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
