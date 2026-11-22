import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Film, 
  ArrowRight, 
  CheckCircle2, 
  Lock,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user, login } = useAuth();

  const handleDemoLogin = async () => {
    try {
      await login('alex.student@gmail.com', 'campuspass123');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-16 py-8">
      
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto px-4 pt-6">
        
        {/* Verification Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-6">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>University Student Network</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          Campus Social Network & Student Hub
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto">
          Connect with classmates across departments, follow club announcements, share 24-hour campus stories, and discuss college life.
        </p>

        {/* Call to Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/register"
            className="w-full sm:w-auto btn-primary px-6 py-3 text-sm flex items-center justify-center gap-2"
          >
            <span>Join with Student Email & USN</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {!user ? (
            <button
              onClick={handleDemoLogin}
              className="w-full sm:w-auto btn-secondary px-5 py-3 text-sm flex items-center justify-center gap-2"
            >
              <span>Explore Demo Account</span>
            </button>
          ) : (
            <Link
              to="/"
              className="w-full sm:w-auto btn-secondary px-5 py-3 text-sm flex items-center justify-center gap-2"
            >
              <span>Go to Campus Feed</span>
            </Link>
          )}
        </div>

        {/* Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Email OTP Verification</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Verified 02JST USN</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Department & Club Hubs</span>
          </div>
        </div>

      </section>

      {/* Feature Cards Grid */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center mb-4">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">Department & Club Communities</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Join focused spaces for Computer Science, Robotics, Photography, coding hackathons, and fest preparations.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-900/60 flex items-center justify-center mb-4">
              <Film className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">24-Hour Campus Stories</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Post quick photos and video clips of cafeteria moments, sports games, and club activities with auto-expiry.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-center mb-4">
              <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">Verified USN Profiles</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Each student gets a verified profile displaying their department, semester, and university seat number.
            </p>
          </div>

        </div>
      </section>

      {/* Simple CTA Box */}
      <section className="max-w-4xl mx-auto px-4 pb-10">
        <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm text-center transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Student Exclusive Network
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto mb-5">
            Registration is open to university students with an email OTP verification and verified USN.
          </p>
          <Link to="/register" className="btn-primary py-2.5 px-6 text-xs sm:text-sm inline-flex">
            Get Started
          </Link>
        </div>
      </section>

    </div>
  );
}
