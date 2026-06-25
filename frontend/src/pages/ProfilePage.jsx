import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { User, BookOpen, Star, FileText, CheckCircle2, Loader2, Award, ListChecks } from 'lucide-react';

const ProfilePage = () => {
  const { user, refreshProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    branch: '',
    year: 3,
    cgpa: '',
    skills: '',
    interests: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [parsedResume, setParsedResume] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        branch: user.branch || '',
        year: user.year || 3,
        cgpa: user.cgpa || '',
        skills: user.skills || '',
        interests: user.interests || '',
      });

      // Parse resume metadata if available
      if (user.resumeParsedData) {
        try {
          const parsed = JSON.parse(user.resumeParsedData);
          setParsedResume(parsed);
        } catch (e) {
          console.error('Failed to parse resume JSON data:', e);
        }
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    const cgpaVal = parseFloat(formData.cgpa);
    if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) {
      setError('CGPA must be a valid float between 0.0 and 10.0');
      setLoading(false);
      return;
    }

    try {
      await userAPI.updateProfile({
        ...formData,
        year: parseInt(formData.year),
        cgpa: cgpaVal,
      });
      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update user profile details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">User Profile Settings</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal and academic settings. Your skills and branch are directly checked by the AI matching filters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Editing details Form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <User className="h-5 w-5 text-indigo-500" /> Academic & Personal Profile
          </h3>

          {success && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 text-emerald-600 dark:text-emerald-450 rounded-xl text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Profile details saved successfully!
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 text-rose-600 dark:text-rose-455 rounded-xl text-sm font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-400 cursor-not-allowed outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Branch / Major</label>
                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm appearance-none"
                >
                  <option>Computer Science</option>
                  <option>Information Technology</option>
                  <option>Electronics & Communication</option>
                  <option>Mechanical Engineering</option>
                  <option>Civil Engineering</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Year</label>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">CGPA (out of 10.0)</label>
              <input
                type="number"
                step="0.01"
                name="cgpa"
                value={formData.cgpa}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Skills (comma separated)</label>
              <textarea
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm h-24 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Career Interests (comma separated)</label>
              <textarea
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:border-indigo-500 outline-none text-sm h-24 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 text-sm"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Parsed Resume Snapshot */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-sm h-fit space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <FileText className="h-5 w-5 text-indigo-500" /> Resume Sync Data
          </h3>

          {!parsedResume ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-655 space-y-3">
              <FileText className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-xs">No parsed resume uploaded on record.</p>
              <p className="text-[10px] leading-relaxed">
                Upload your resume in the **Resume Analysis** module to automatically synchronize and view your skills, degree details, projects, and certifications.
              </p>
            </div>
          ) : (
            <div className="space-y-5 text-sm">
              {/* Extracted Education */}
              {parsedResume.education && parsedResume.education.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> Education history
                  </span>
                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-350 space-y-1">
                    {parsedResume.education.map((edu, idx) => (
                      <li key={idx} className="line-clamp-2">{edu}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Extracted Projects */}
              {parsedResume.projects && parsedResume.projects.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <ListChecks className="h-3.5 w-3.5" /> Projects Bulletins
                  </span>
                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-355 space-y-1">
                    {parsedResume.projects.map((proj, idx) => (
                      <li key={idx} className="line-clamp-2">{proj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Extracted Certs */}
              {parsedResume.certifications && parsedResume.certifications.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> Certifications
                  </span>
                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-355 space-y-1">
                    {parsedResume.certifications.map((cert, idx) => (
                      <li key={idx} className="line-clamp-2">{cert}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
