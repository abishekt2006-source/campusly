import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Image, 
  Video, 
  Flame, 
  Clock, 
  TrendingUp, 
  RefreshCw,
  PlusSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/feed/PostCard';
import StoriesCarousel from '../components/stories/StoriesCarousel';
import api from '../services/api';

export default function HomePage() {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('trending');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch posts from backend & merge persistent local posts
  const fetchFeed = async (category) => {
    setLoading(true);
    const localPosts = JSON.parse(localStorage.getItem('campusly_local_posts') || '[]');

    try {
      const res = await api.get(`/posts?category=${category}`);
      const remotePosts = res.data || [];
      const remoteIds = new Set(remotePosts.map((p) => p.id));
      const filteredLocal = localPosts.filter((p) => !remoteIds.has(p.id));
      setPosts([...filteredLocal, ...remotePosts]);
    } catch (err) {
      console.warn('Could not fetch posts feed from backend, keeping local posts:', err.message);
      
      const fallbackPosts = [
        {
          id: 'fb-1',
          content: 'Campus Annual Tech Symposium has opened paper submissions! CS and IS students can register their team projects by Friday. Reach out to the department lab coordinators for guidelines! 🚀',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          community: { id: 'cs-dept', name: 'Computer Science Dept', slug: 'cs-dept' },
          author: {
            id: 'demo-1',
            username: 'alex.cs',
            full_name: 'Alex Johnson',
            department: 'Computer Science',
            semester: 6,
            usn: '02JST21CS012',
            is_verified: true,
            avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
          },
          upvote_count: 24,
          downvote_count: 1,
          like_count: 18,
          comment_count: 5,
          user_voted: 0,
          user_liked: false,
          user_bookmarked: false,
          media: []
        },
        {
          id: 'fb-2',
          content: 'Golden hour at the campus library gardens. Mid-term revision sessions hit differently with this view! ☕📚',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          community: { id: 'shutterbugs', name: 'Campus Photography Club', slug: 'shutterbugs' },
          author: {
            id: 'demo-2',
            username: 'priya_m',
            full_name: 'Priya Mohan',
            department: 'Electronics & Communication',
            semester: 4,
            usn: '02JST22EC088',
            is_verified: true,
            avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100'
          },
          upvote_count: 56,
          downvote_count: 0,
          like_count: 42,
          comment_count: 8,
          user_voted: 0,
          user_liked: false,
          user_bookmarked: false,
          media: [
            {
              media_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000',
              media_type: 'image',
              aspect_ratio: '16:9'
            }
          ]
        }
      ];

      const localIds = new Set(localPosts.map((p) => p.id));
      setPosts([...localPosts, ...fallbackPosts.filter((p) => !localIds.has(p.id))]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed(activeTab);
  }, [activeTab]);

  const handleDeletePost = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p.id !== deletedId));
    const localPosts = JSON.parse(localStorage.getItem('campusly_local_posts') || '[]');
    localStorage.setItem(
      'campusly_local_posts',
      JSON.stringify(localPosts.filter((p) => p.id !== deletedId))
    );
  };

  return (
    <div className="space-y-5">
      
      {/* 1. SNAPCHAT STORIES CAROUSEL */}
      <StoriesCarousel />

      {/* 2. CREATE POST QUICK TRIGGER */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <img
            src={profile?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile?.username || 'user'}`}
            alt="Avatar"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
          />
          <Link
            to="/create-post"
            className="flex-1 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#161f30] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-blue-500/50 transition-all flex items-center justify-between"
          >
            <span>What's happening on campus?</span>
            <PlusSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </Link>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 px-1 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/create-post" className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            <Image className="w-3.5 h-3.5 text-emerald-500" />
            <span>Photo</span>
          </Link>
          <Link to="/create-post" className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            <Video className="w-3.5 h-3.5 text-blue-500" />
            <span>Video</span>
          </Link>
          <Link to="/communities" className="flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Clubs</span>
          </Link>
        </div>
      </div>

      {/* 3. FEED CATEGORY TABS */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1 p-1 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          {[
            { id: 'trending', label: 'Trending', icon: Flame },
            { id: 'latest', label: 'Latest', icon: Clock },
            { id: 'popular', label: 'Top Rated', icon: TrendingUp },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => fetchFeed(activeTab)}
          className="p-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          title="Refresh Feed"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600 dark:text-blue-400' : ''}`} />
        </button>
      </div>

      {/* 4. POST FEED LIST */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5 flex-1">
                  <div className="w-32 h-3.5 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="w-20 h-2.5 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
              <div className="w-full h-12 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-center space-y-2.5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No posts in this feed yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Be the first student to post about an event, notes, or campus questions!
          </p>
          <Link to="/create-post" className="btn-primary py-2 px-4 text-xs inline-flex mt-2">
            Create First Post
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
          ))}
        </div>
      )}

    </div>
  );
}
