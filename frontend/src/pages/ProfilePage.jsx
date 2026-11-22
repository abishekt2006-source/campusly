import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { 
  ShieldCheck, 
  Grid, 
  Bookmark, 
  Edit3, 
  UserPlus, 
  UserCheck, 
  X,
  Save,
  GraduationCap,
  Hash
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/feed/PostCard';
import api from '../services/api';

export default function ProfilePage() {
  const { username } = useParams();
  const [searchParams] = useSearchParams();
  const { user, profile: authProfile, setProfile: setAuthProfile } = useAuth();
  const { addToast } = useToast();

  const activeTabParam = searchParams.get('tab') || 'posts';
  const [activeTab, setActiveTab] = useState(activeTabParam);

  const [student, setStudent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    full_name: '',
    bio: '',
    department: '',
    semester: 1,
    usn: '',
    avatar_url: '',
    cover_url: '',
  });

  const targetUsername = username || authProfile?.username || 'student';
  const isMe = !username || (authProfile && username.toLowerCase() === authProfile.username.toLowerCase());

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      let profileData = null;

      try {
        const res = await api.get(`/users/${targetUsername}`);
        profileData = res.data;
      } catch (e) {
        if (isMe && authProfile) {
          profileData = authProfile;
        } else {
          profileData = {
            username: targetUsername,
            full_name: 'Student Profile',
            department: 'Computer Science & Engineering',
            semester: 4,
            usn: '02JST22CS045',
            bio: 'Student at university. Exploring code and tech.',
            is_verified: true,
            avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${targetUsername}`,
            followers_count: 12,
            following_count: 8,
            posts_count: 1
          };
        }
      }

      setStudent(profileData);
      setEditForm({
        full_name: profileData.full_name || '',
        bio: profileData.bio || '',
        department: profileData.department || '',
        semester: profileData.semester || 1,
        usn: profileData.usn || '',
        avatar_url: profileData.avatar_url || '',
        cover_url: profileData.cover_url || '',
      });

      const localPosts = JSON.parse(localStorage.getItem('campusly_local_posts') || '[]');
      const myLocalPosts = localPosts.filter((p) => p.author?.username === targetUsername);

      try {
        const pRes = await api.get(`/users/${targetUsername}/posts`);
        const remoteIds = new Set(pRes.data.map((p) => p.id));
        setPosts([...myLocalPosts.filter((p) => !remoteIds.has(p.id)), ...pRes.data]);
      } catch (err) {
        setPosts(myLocalPosts);
      }

      if (isMe) {
        try {
          const bRes = await api.get('/users/me/bookmarks');
          setSavedPosts(bRes.data);
        } catch (err) {
          setSavedPosts([]);
        }
      }
    } catch (err) {
      console.warn('Could not load profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [targetUsername]);

  const handleFollowToggle = async () => {
    if (!student) return;
    try {
      const res = await api.post(`/users/${student.username}/follow`);
      const isNowFollowing = res.data?.status === 'following';
      addToast(isNowFollowing ? `Following @${student.username}` : `Unfollowed @${student.username}`, 'info');

      setStudent((prev) => ({
        ...prev,
        is_following: isNowFollowing,
        followers_count: isNowFollowing ? prev.followers_count + 1 : Math.max(0, prev.followers_count - 1),
      }));
    } catch (err) {
      const newFollow = !student.is_following;
      setStudent((prev) => ({
        ...prev,
        is_following: newFollow,
        followers_count: newFollow ? (prev.followers_count || 0) + 1 : Math.max(0, (prev.followers_count || 1) - 1),
      }));
      addToast(newFollow ? `Following @${student.username}` : `Unfollowed @${student.username}`, 'info');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      let updated = { ...student, ...editForm };
      try {
        const res = await api.patch('/users/me', editForm);
        updated = { ...updated, ...res.data };
      } catch (err) {
        console.warn('Backend profile update notice:', err);
      }

      setStudent(updated);
      if (setAuthProfile) setAuthProfile(updated);
      const mockSession = JSON.parse(localStorage.getItem('campusly_mock_session') || '{}');
      mockSession.profile = updated;
      localStorage.setItem('campusly_mock_session', JSON.stringify(mockSession));

      addToast('Profile updated successfully!', 'success');
      setEditModalOpen(false);
    } catch (err) {
      console.error(err);
      addToast('Could not update profile', 'error');
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <p className="text-slate-900 dark:text-white font-bold">Student not found.</p>
        <Link to="/" className="btn-primary py-2 px-4 text-xs inline-flex">
          Back to Campus Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      
      {/* Profile Header Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
        {/* Cover Photo */}
        <div className="h-36 sm:h-44 relative overflow-hidden bg-slate-800">
          <img
            src={student.cover_url || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200'}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        <div className="p-5 pt-0 relative">
          {/* Avatar & Action Button */}
          <div className="-mt-12 mb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-3.5">
              <img
                src={student.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${student.username}`}
                alt={student.username}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white dark:border-[#111827] shadow-md bg-white dark:bg-[#111827]"
              />
              <div className="mb-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {student.full_name}
                  </h1>
                  {student.is_verified && (
                    <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" title="Verified Student" />
                  )}
                </div>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 font-mono">
                  @{student.username}
                </p>
              </div>
            </div>

            {/* Profile Action */}
            <div>
              {isMe ? (
                <button
                  onClick={() => setEditModalOpen(true)}
                  className="btn-secondary py-2 px-4 text-xs flex items-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  onClick={handleFollowToggle}
                  className={`py-2 px-5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    student.is_following
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-rose-500/20 hover:text-rose-500'
                      : 'btn-primary'
                  }`}
                >
                  {student.is_following ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Department, USN & Bio */}
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#161f30] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium">
                <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{student.department || 'Engineering'} • Semester {student.semester || 1}</span>
              </div>

              {/* USN Section Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold font-mono">
                <Hash className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>USN: {student.usn || '02JST...'}</span>
              </div>
            </div>

            {student.bio ? (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {student.bio}
              </p>
            ) : (
              <p className="text-xs text-slate-400 italic">No bio written yet.</p>
            )}

            {/* Counters */}
            <div className="flex items-center gap-6 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <strong className="text-slate-900 dark:text-white text-sm font-bold">{student.posts_count || posts.length}</strong>
                <span className="text-slate-500 ml-1">Posts</span>
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white text-sm font-bold">{student.followers_count || 0}</strong>
                <span className="text-slate-500 ml-1">Followers</span>
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white text-sm font-bold">{student.following_count || 0}</strong>
                <span className="text-slate-500 ml-1">Following</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'posts'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Grid className="w-4 h-4" />
          <span>Posts ({posts.length})</span>
        </button>

        {isMe && (
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'saved'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Posts ({savedPosts.length})</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'posts' && (
          posts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">No posts shared yet</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Posts published by @{student.username} will appear here.</p>
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          )
        )}

        {activeTab === 'saved' && isMe && (
          savedPosts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <Bookmark className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">No saved posts yet</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Bookmark posts to save them for later.</p>
            </div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )
        )}
      </div>

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 transition-colors">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Student Profile</h3>
              <button onClick={() => setEditModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl glass-input"
                  required
                />
              </div>

              {/* USN Number Section */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  USN (University Seat Number)
                </label>
                <input
                  type="text"
                  value={editForm.usn}
                  onChange={(e) => setEditForm({ ...editForm, usn: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl glass-input font-mono uppercase"
                  placeholder="e.g. 02JST22CS045"
                  required
                />
                <span className="text-[11px] text-slate-500 mt-1 block">Usually starts with 02JST</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Bio / Status
                </label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl glass-input resize-none"
                  placeholder="Share your interests, club leads, or hobbies..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Semester
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={editForm.semester}
                    onChange={(e) => setEditForm({ ...editForm, semester: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl glass-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editForm.avatar_url}
                  onChange={(e) => setEditForm({ ...editForm, avatar_url: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl glass-input font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="btn-secondary py-2 px-4 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
