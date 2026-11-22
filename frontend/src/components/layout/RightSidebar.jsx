import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Calendar, Users, ArrowRight } from 'lucide-react';

export default function RightSidebar() {
  const trendingCommunities = [
    {
      name: 'Computer Science Dept',
      slug: 'cs-dept',
      members: '1.2k',
      avatar: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=100',
    },
    {
      name: 'Campus Memes & Banter',
      slug: 'campus-memes',
      members: '2.4k',
      avatar: 'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=100',
    },
    {
      name: 'Coding & Hackathons',
      slug: 'coding-club',
      members: '890',
      avatar: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100',
    },
    {
      name: 'Photography Club',
      slug: 'shutterbugs',
      members: '640',
      avatar: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100',
    },
  ];

  const upcomingEvents = [
    {
      title: 'Annual Tech Fest 2026',
      date: 'NOV 28',
      location: 'Main Auditorium',
      tag: 'Fest',
    },
    {
      title: 'Inter-College Hackathon',
      date: 'DEC 05',
      location: 'CS Lab 3',
      tag: 'Hackathon',
    },
    {
      title: 'Acoustic Jam Night',
      date: 'DEC 12',
      location: 'Open Amphitheatre',
      tag: 'Cultural',
    },
  ];

  return (
    <aside className="w-80 sticky top-20 hidden xl:flex flex-col gap-6 py-2 h-[calc(100vh-5.5rem)] overflow-y-auto pr-1">
      
      {/* Trending Communities Card */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">Campus Communities</h3>
          </div>
          <Link to="/communities" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            View All
          </Link>
        </div>

        <div className="space-y-3">
          {trendingCommunities.map((comm) => (
            <div key={comm.slug} className="flex items-center justify-between gap-3 group">
              <Link to={`/community/${comm.slug}`} className="flex items-center gap-3 min-w-0 flex-1">
                <img
                  src={comm.avatar}
                  alt={comm.name}
                  className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    c/{comm.slug}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{comm.name}</p>
                </div>
              </Link>
              <span className="text-[11px] text-slate-500 font-medium">{comm.members}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Campus Events */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">Campus Calendar</h3>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            Upcoming
          </span>
        </div>

        <div className="space-y-3">
          {upcomingEvents.map((ev, idx) => (
            <div key={idx} className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#161f30] transition-colors">
              <div className="px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-center flex-shrink-0">
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block leading-none">
                  {ev.date}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{ev.title}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{ev.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-2 text-[11px] text-slate-500 space-y-1">
        <p>© 2026 Campusly Network. College Exclusive.</p>
        <div className="flex gap-2">
          <Link to="/about" className="hover:underline">About</Link>
          <span>•</span>
          <Link to="/guidelines" className="hover:underline">Guidelines</Link>
          <span>•</span>
          <Link to="/privacy" className="hover:underline">Privacy</Link>
        </div>
      </div>

    </aside>
  );
}
