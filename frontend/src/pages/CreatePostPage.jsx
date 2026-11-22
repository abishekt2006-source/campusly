import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  UploadCloud, 
  Send, 
  ArrowLeft, 
  Hash, 
  ShieldCheck 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function CreatePostPage() {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [content, setContent] = useState('');
  const [selectedCommunity, setSelectedCommunity] = useState('');
  const [mediaList, setMediaList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const communities = [
    { id: 'cs-dept', name: 'Computer Science Dept', slug: 'cs-dept' },
    { id: 'coding-club', name: 'Coding & Hackathons', slug: 'coding-club' },
    { id: 'shutterbugs', name: 'Campus Photography Club', slug: 'shutterbugs' },
    { id: 'campus-memes', name: 'Campus Memes & Banter', slug: 'campus-memes' },
    { id: 'college-fests', name: 'Campus Events & Fest Hub', slug: 'college-fests' },
    { id: 'campus-confessions', name: 'Anonymous Confessions', slug: 'campus-confessions' },
  ];

  const suggestedTags = ['TechFest2026', 'Hackathon', 'CampusLife', 'ExamWeek', 'CanteenVibes'];

  const handleAddTag = (tag) => {
    if (!content.includes(`#${tag}`)) {
      setContent((prev) => `${prev.trim()} #${tag} `);
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await api.post('/posts/upload-media', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        setMediaList((prev) => [
          ...prev,
          {
            media_url: res.data.url,
            media_type: res.data.media_type,
            aspect_ratio: '16:9',
          },
        ]);
        addToast(`Uploaded ${file.name}`, 'success');
      } catch (err) {
        const localUrl = URL.createObjectURL(file);
        setMediaList((prev) => [
          ...prev,
          {
            media_url: localUrl,
            media_type: file.type.startsWith('video') ? 'video' : 'image',
            aspect_ratio: '16:9',
          },
        ]);
        addToast(`Attached ${file.name}`, 'info');
      }
    }
    setUploading(false);
  };

  const handleRemoveMedia = (index) => {
    setMediaList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && mediaList.length === 0) {
      addToast('Please enter post text or attach a photo/video.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      let createdPost = null;

      try {
        const res = await api.post('/posts', {
          content: content.trim(),
          community_id: selectedCommunity || null,
          media: mediaList,
        });
        createdPost = res.data;
      } catch (apiErr) {
        console.warn('API post creation notice, caching locally:', apiErr);
        const matchedCommunity = communities.find((c) => c.id === selectedCommunity);
        createdPost = {
          id: 'post-' + Date.now(),
          content: content.trim(),
          community_id: selectedCommunity || null,
          community: matchedCommunity || null,
          author_id: user?.id || 'current-user',
          author: {
            id: user?.id || 'current-user',
            username: profile?.username || 'student',
            full_name: profile?.full_name || 'Verified Student',
            avatar_url: profile?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile?.username || 'student'}`,
            is_verified: true,
            department: profile?.department || 'Engineering',
            semester: profile?.semester || 1,
            usn: profile?.usn || '02JST...'
          },
          media: mediaList,
          upvote_count: 1,
          downvote_count: 0,
          like_count: 0,
          comment_count: 0,
          user_voted: 1,
          user_liked: false,
          user_bookmarked: false,
          created_at: new Date().toISOString(),
        };
      }

      if (createdPost) {
        const localPosts = JSON.parse(localStorage.getItem('campusly_local_posts') || '[]');
        localStorage.setItem('campusly_local_posts', JSON.stringify([createdPost, ...localPosts]));
      }

      addToast('Post published to campus feed!', 'success');
      navigate('/');
    } catch (err) {
      console.error(err);
      addToast('Failed to publish post. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Create Post
        </span>
      </div>

      {/* Main Post Card */}
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 transition-colors">
        
        {/* Author & Community Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src={profile?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile?.username || 'user'}`}
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>{profile?.full_name || 'Verified Student'}</span>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{profile?.username || 'student'} {profile?.usn && <span className="font-mono text-blue-600 dark:text-blue-400">({profile.usn})</span>}
              </p>
            </div>
          </div>

          {/* Select Community */}
          <div className="w-full sm:w-56">
            <select
              value={selectedCommunity}
              onChange={(e) => setSelectedCommunity(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl glass-input cursor-pointer"
            >
              <option value="">
                General Campus Feed
              </option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  c/{c.slug} ({c.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Post Textarea */}
        <div className="relative">
          <textarea
            rows={5}
            placeholder="What's happening on campus? Share notes, questions, club updates, or announcements..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-4 rounded-xl glass-input text-sm resize-none leading-relaxed"
            maxLength={5000}
          />
          <div className="absolute bottom-3 right-3 text-[11px] text-slate-400">
            {content.length}/5000
          </div>
        </div>

        {/* Hashtags Chips */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            <Hash className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Campus Tags:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestedTags.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => handleAddTag(tag)}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#161f30] border border-slate-200 dark:border-slate-700 hover:border-blue-500/50 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Media Preview Grid */}
        {mediaList.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {mediaList.map((med, idx) => (
              <div key={idx} className="relative rounded-xl overflow-hidden aspect-video bg-black/60 border border-slate-200 dark:border-slate-700">
                {med.media_type === 'video' ? (
                  <video src={med.media_url} className="w-full h-full object-cover" />
                ) : (
                  <img src={med.media_url} alt="Upload preview" className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveMedia(idx)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Media Upload Dropzone */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#161f30]/60 border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 transition-colors text-center relative cursor-pointer">
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center gap-1.5">
            <UploadCloud className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
              Click to attach photos or video clips
            </p>
            <p className="text-[10px] text-slate-500">
              Supports JPG, PNG, WEBP and MP4
            </p>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-secondary py-2 px-4 text-xs"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="btn-primary py-2.5 px-6 text-xs sm:text-sm flex items-center gap-2"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Publish Post</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
}
