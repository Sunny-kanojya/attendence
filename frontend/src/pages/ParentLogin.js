import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parentLogin } from '../services/api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function ParentLogin() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      showError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const res = await parentLogin(formData.email, formData.password);
      localStorage.setItem('parentToken', res.data.token);
      localStorage.setItem('parent', JSON.stringify(res.data.parent));
      success('Login successful');
      navigate('/parent/dashboard');
    } catch (err) {
      showError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Parent Portal
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to view your child's attendance and fee information
          </p>
        </div>
        <Card className="space-y-6">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={!formData.email || !formData.password}
            >
              Sign in
            </Button>
          </form>
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Contact school administration if you need login credentials
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
