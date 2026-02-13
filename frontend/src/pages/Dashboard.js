import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudents } from '../services/api';
import { getCurrentMonth, getMonthOptions } from '../utils/helpers';
import Card from '../components/ui/Card';
import { CardSkeleton } from '../components/ui/Skeleton';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalStudents: 0, loading: true });

  useEffect(() => {
    let cancelled = false;
    getStudents({ limit: 1 })
      .then(({ data }) => {
        if (!cancelled) setStats({ totalStudents: data.pagination?.total ?? 0, loading: false });
      })
      .catch(() => {
        if (!cancelled) setStats((s) => ({ ...s, loading: false }));
      });
    return () => { cancelled = true; };
  }, []);

  const currentMonth = getCurrentMonth();
  const monthLabel = getMonthOptions().find((m) => m.value === currentMonth)?.label || currentMonth;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.loading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </>
        ) : (
          <>
            <Card className="border-l-4 border-l-primary-500">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center text-2xl shadow-sm">
                  👥
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Students</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalStudents}</p>
                </div>
              </div>
            </Card>
            <Link to="/students">
              <Card className="hover:shadow-lg transition-all cursor-pointer border-l-4 border-l-green-500 group">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                    ➕
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Manage Students</p>
                    <p className="text-green-600 font-semibold mt-1">Add / Edit students</p>
                  </div>
                </div>
              </Card>
            </Link>
            <Link to="/attendance">
              <Card className="hover:shadow-lg transition-all cursor-pointer border-l-4 border-l-amber-500 group">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                    📅
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Attendance</p>
                    <p className="text-amber-600 font-semibold mt-1">Mark attendance</p>
                  </div>
                </div>
              </Card>
            </Link>
            <Link to="/fees">
              <Card className="hover:shadow-lg transition-all cursor-pointer border-l-4 border-l-blue-500 group">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                    💰
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Fees</p>
                    <p className="text-blue-600 font-semibold mt-1">Fee records</p>
                  </div>
                </div>
              </Card>
            </Link>
          </>
        )}
      </div>
      <Card title="Quick Actions">
        <p className="text-gray-600 text-sm mb-6">
          Current month: <strong className="text-gray-900">{monthLabel}</strong>. Use the navigation to manage students, attendance, and fees.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/students"
            className="inline-flex items-center px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm hover:shadow-md transition-all"
          >
            Students
          </Link>
          <Link
            to="/attendance"
            className="inline-flex items-center px-5 py-2.5 bg-amber-600 text-white text-sm font-semibold rounded-lg hover:bg-amber-700 shadow-sm hover:shadow-md transition-all"
          >
            Attendance
          </Link>
          <Link
            to="/fees"
            className="inline-flex items-center px-5 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 shadow-sm hover:shadow-md transition-all"
          >
            Fees
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center px-5 py-2.5 bg-gray-600 text-white text-sm font-semibold rounded-lg hover:bg-gray-700 shadow-sm hover:shadow-md transition-all"
          >
            Reports
          </Link>
        </div>
      </Card>
    </div>
  );
}
