import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Calendar, Lock, ShieldCheck, ArrowRight, Layers, HelpCircle } from 'lucide-react';
import emailService from '../services/emailService';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Male',
    department: 'Engineering',
    role: 'EMPLOYEE',
    employeeId: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const departments = ['Engineering', 'Human Resources', 'Finance', 'Information Technology', 'Compliance', 'Administration'];
  const roles = [
    { value: 'SUPER_ADMIN', label: 'Super Admin' },
    { value: 'EMPLOYEE', label: 'Employee / Software Engineer' },
    { value: 'TEAM_LEAD', label: 'Team Lead' },
    { value: 'MANAGER', label: 'Department Manager' },
    { value: 'HR_MANAGER', label: 'HR Manager' },
    { value: 'FINANCE', label: 'Finance Executive' },
    { value: 'IT_ADMIN', label: 'IT Administrator' },
    { value: 'AUDITOR', label: 'Compliance Auditor' }
  ];

  const validate = () => {
    const tempErrors = {};
    if (!formData.firstName.trim()) tempErrors.firstName = 'First Name is required.';
    if (!formData.lastName.trim()) tempErrors.lastName = 'Last Name is required.';

    // Email regex
    if (!formData.email) {
      tempErrors.email = 'Email Address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      tempErrors.email = 'Invalid email address format.';
    }

    // Phone format
    if (!formData.phone) {
      tempErrors.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      tempErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!formData.dob) tempErrors.dob = 'Date of birth is required.';

    // Password complexity check
    if (!formData.password) {
      tempErrors.password = 'Password is required.';
    } else {
      if (formData.password.length < 8) {
        tempErrors.password = 'Password must be at least 8 characters.';
      } else if (!/[A-Z]/.test(formData.password)) {
        tempErrors.password = 'Password must contain at least one uppercase letter.';
      } else if (!/[0-9]/.test(formData.password)) {
        tempErrors.password = 'Password must contain at least one number.';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
        tempErrors.password = 'Password must contain at least one special character.';
      }
    }

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.acceptTerms) {
      tempErrors.acceptTerms = 'You must accept the terms & conditions.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await register(formData);

      // Simulate Email OTP logs
      emailService.logOTPEmail(response.email, response.otpCode);

      // Redirect to OTP page, passing email state
      navigate(`/verify-otp?email=${encodeURIComponent(response.email)}`);
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 pt-24 pb-12">
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-3xl w-full glass-panel p-6 sm:p-8 rounded-3xl border border-slate-850 z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-650">
              <Layers size={20} />
            </div>
            <span className="font-bold text-slate-100 tracking-tight text-lg">AverionOps<span className="text-indigo-400">AI</span></span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-100">Create Employee Account</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Fill in details to provision your enterprise clearance profile and register for OTP authentication.
          </p>
        </div>

        {serverError && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-400 rounded-lg text-xs leading-relaxed text-center">
            {serverError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          {/* Row 1: Name Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={`w-full px-3 py-2 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.firstName ? 'border-rose-650' : 'border-slate-800'}`}
                placeholder="Rahul"
              />
              {errors.firstName && <p className="text-[10px] text-rose-455">{errors.firstName}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Middle Name (Opt)</label>
              <input
                type="text"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                placeholder="Kumar"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={`w-full px-3 py-2 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.lastName ? 'border-rose-650' : 'border-slate-800'}`}
                placeholder="Mehta"
              />
              {errors.lastName && <p className="text-[10px] text-rose-455">{errors.lastName}</p>}
            </div>
          </div>

          {/* Row 2: Contact & DOB */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail size={12} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.email ? 'border-rose-650' : 'border-slate-800'}`}
                  placeholder="rahul.mehta@ewm.com"
                />
              </div>
              {errors.email && <p className="text-[10px] text-rose-455">{errors.email}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
              <div className="relative">
                <Phone size={12} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.phone ? 'border-rose-650' : 'border-slate-800'}`}
                  placeholder="9876543213"
                />
              </div>
              {errors.phone && <p className="text-[10px] text-rose-455">{errors.phone}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date of Birth</label>
              <div className="relative">
                <Calendar size={12} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.dob ? 'border-rose-650' : 'border-slate-800'}`}
                />
              </div>
              {errors.dob && <p className="text-[10px] text-rose-455">{errors.dob}</p>}
            </div>
          </div>

          {/* Row 3: Department, Role & ID */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none cursor-pointer"
              >
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none text-indigo-400 font-semibold cursor-pointer"
              >
                {roles.map(r => (
                  <option key={r.value} value={r.value} className="text-slate-300 bg-slate-950">{r.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Employee ID (Opt)</label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                placeholder="EMP004"
              />
            </div>
          </div>

          {/* Row 4: Password Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock size={12} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.password ? 'border-rose-650' : 'border-slate-800'}`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password ? (
                <p className="text-[10px] text-rose-455 leading-normal">{errors.password}</p>
              ) : (
                <p className="text-[9px] text-slate-500 leading-normal">
                  Must be 8+ chars with 1 Uppercase, 1 Number, and 1 Special Character.
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock size={12} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 ${errors.confirmPassword ? 'border-rose-650' : 'border-slate-800'}`}
                  placeholder="••••••••"
                />
              </div>
              {errors.confirmPassword && <p className="text-[10px] text-rose-455">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="space-y-1.5 pt-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="accent-indigo-500 rounded border-slate-800 bg-slate-950 w-4 h-4 cursor-pointer"
              />
              <span className="text-slate-400 font-medium">I accept the terms & conditions of the EWM Platform.</span>
            </label>
            {errors.acceptTerms && <p className="text-[10px] text-rose-455">{errors.acceptTerms}</p>}
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 justify-between">
            <span className="text-slate-400">
              Already have an account? <Link to="/login" className="text-indigo-400 hover:underline">Sign In</Link>
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold tracking-wider flex items-center justify-center gap-2 shadow-glow-indigo transition-colors cursor-pointer"
            >
              {submitting ? 'Creating Profile...' : 'Create Account'}
              <ArrowRight size={14} />
            </button>
          </div>
        </form>

        <div className="flex items-start gap-2 text-[10px] text-slate-500 border-t border-slate-850 pt-4">
          <HelpCircle size={14} className="flex-shrink-0 text-slate-600 mt-0.5" />
          <span>After profile registration, an activation code is generated. Your account will remain locked until validated. Check the server console logs for the OTP.</span>
        </div>
      </div>
    </div>
  );
}
