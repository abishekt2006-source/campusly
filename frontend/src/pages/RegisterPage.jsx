import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  GraduationCap, 
  AtSign, 
  ShieldCheck, 
  ArrowRight, 
  AlertCircle,
  Hash,
  KeyRound,
  RotateCw,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { register, sendOtp, verifyOtp } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Step 1: Details, Step 2: Email OTP Verification
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    usn: '',
    username: '',
    department: 'Computer Science & Engineering',
    semester: '1',
    password: '',
    confirmPassword: '',
  });

  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval = null;
    if (step === 2 && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else if (resendTimer === 0) {
      setCanResend(true);
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  const departments = [
    'Computer Science & Engineering',
    'Electronics & Communication (ECE)',
    'Electrical & Electronics (EEE)',
    'Instrumentation Technology (IT/ICE)',
    'Mechanical Engineering',
    'Civil Engineering',
    'Information Science & Engineering',
    'Biotechnology',
    'Master of Computer Applications (MCA)',
    'Business Administration (MBA)',
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'email' && !prev.username && value.includes('@')) {
        updated.username = value.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '');
      }
      return updated;
    });
  };

  // Step 1: Submit details and send OTP to email
  const handleProceedToOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (!formData.usn.trim()) {
      setErrorMsg('Please enter your University Seat Number (USN).');
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtp(formData.email.trim());
      setStep(2);
      setResendTimer(60);
      setCanResend(false);

      if (res?.demo_code) {
        addToast(`Verification code sent to ${formData.email}! (Test Code: ${res.demo_code})`, 'info');
      } else {
        addToast(`Verification code sent to ${formData.email}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to dispatch verification email.');
      addToast(err.message || 'Could not send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!canResend || loading) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await sendOtp(formData.email.trim());
      setResendTimer(60);
      setCanResend(false);
      if (res?.demo_code) {
        addToast(`New code sent! (Test Code: ${res.demo_code})`, 'info');
      } else {
        addToast(`New verification code sent to ${formData.email}!`, 'success');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and finalize registration
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (otpCode.trim().length < 4) {
      setErrorMsg('Please enter the verification code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      // 1. Verify OTP
      await verifyOtp(formData.email.trim(), otpCode.trim());

      // 2. Complete student account registration
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        usn: formData.usn.trim().toUpperCase(),
        username: formData.username.trim().toLowerCase(),
        department: formData.department,
        semester: formData.semester,
        password: formData.password,
        otp: otpCode.trim()
      });

      addToast('Email verified! Welcome to Campusly.', 'success');
      navigate('/');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Verification failed. Please check the OTP code.');
      addToast(err.message || 'Verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white mx-auto mb-3 shadow-md">
            {step === 1 ? <GraduationCap className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {step === 1 ? 'Create Student Account' : 'Verify Student Email'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {step === 1
              ? 'Sign up with your student email and university seat number'
              : `We sent a 6-digit verification code to ${formData.email}`}
          </p>
        </div>

        {/* Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl transition-colors">
          
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 flex items-start gap-2.5 text-rose-700 dark:text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {step === 1 ? (
            /* ================= STEP 1: REGISTRATION DETAILS ================= */
            <form onSubmit={handleProceedToOtp} className="space-y-4">
              
              {/* Full Name & USN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Your Full Name"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    USN Number
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="usn"
                      placeholder="e.g. 02JST22CS045"
                      value={formData.usn}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input uppercase font-mono"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Email & Username */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Student Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      name="email"
                      placeholder="student@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Choose Username
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      name="username"
                      placeholder="alex_22"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Department & Semester */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Department / Branch
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs rounded-xl glass-input cursor-pointer"
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Semester
                  </label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs rounded-xl glass-input cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      name="password"
                      placeholder="Min 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Repeat password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl glass-input"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Terms note */}
              <div className="pt-1">
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  By continuing, an OTP verification code will be dispatched to your student email.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Proceed & Send Verification OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ================= STEP 2: EMAIL OTP VERIFICATION ================= */
            <form onSubmit={handleVerifyAndRegister} className="space-y-5 animate-fade-in">
              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-center space-y-1">
                <p className="text-xs font-medium text-blue-900 dark:text-blue-200">
                  Enter the 6-digit code sent to:
                </p>
                <p className="text-sm font-bold text-blue-700 dark:text-blue-400 font-mono">
                  {formData.email}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center uppercase tracking-wider">
                  Verification Code
                </label>
                <div className="relative max-w-xs mx-auto">
                  <KeyRound className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="123456"
                    className="w-full pl-11 pr-4 py-3 text-center text-xl sm:text-2xl font-mono tracking-widest rounded-xl glass-input"
                    autoFocus
                    required
                  />
                </div>
              </div>

              {/* Resend Action */}
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 px-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Details</span>
                </button>

                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Resend OTP</span>
                  </button>
                ) : (
                  <span>Resend in {resendTimer}s</span>
                )}
              </div>

              {/* Complete Registration Button */}
              <button
                type="submit"
                disabled={loading || otpCode.length < 4}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify & Complete Registration</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Already have an account link */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Already verified?{' '}
              <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                Sign in to Campusly
              </Link>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
