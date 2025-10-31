// src/pages/AdminPostEdit.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { get, put, del } from '../utils/api';
import { getPostDetail } from '../services/postService';
import type { PostDetail } from '../services/postService';
import MultiFileUpload from '../components/shared/FileUpload';
import TextEditor from '../components/shared/TextEditor';
import toast from 'react-hot-toast';
import { withAuth } from '../components/HOC/WithAuth';

const contributorRoleOptions = [
  { label: 'Select a role', value: '' },
  { label: 'Lead Author', value: 'Lead Author' },
  { label: 'Author', value: 'Author' },
  { label: 'Co-Author', value: 'Co-Author' },
  { label: 'Reviewer', value: 'Reviewer' },
  { label: 'Editor', value: 'Editor' },
  { label: 'Contributor', value: 'Contributor' },
];

const AdminPostEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [post, setPost] = useState<PostDetail | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [abstract, setAbstract] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [contributors, setContributors] = useState<Array<{ fullName: string; email?: string; affiliation?: string; orcidId?: string; profileUrl?: string; role: string }>>([]);
  const [reviewers, setReviewers] = useState<Array<{ fullName: string; email: string; affiliation?: string; country: string; isLocal: boolean }>>([]);
  const [published, setPublished] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const detail = await getPostDetail(id);
        setPost(detail);
        setTitle(detail.title || '');
        setSlug(detail.slug || '');
        setImageUrl(detail.imageUrl || '');
        setAbstract(detail.abstract || '');
        setExcerpt(detail.excerpt || '');
        setCategoryId(detail.category?.id || '');
        setPdfUrl(detail.pdfUrl || null);
        setPublished(!!detail.published);
        setPublishedAt(detail.publishedAt || null);
        setFiles((detail.files || []).map(f => f.url));
        setContributors((detail.contributors || []).map(c => ({
          fullName: c.contributor?.fullName,
          email: c.contributor?.email,
          affiliation: c.contributor?.affiliation,
          orcidId: c.contributor?.orcidId,
          profileUrl: c.contributor?.profileUrl,
          role: c.role,
        })));
        const cats = await get<Array<{ id: string; name: string }>>('/categories');
        setCategories(cats);
        // reviewers
        if (detail.reviewers && Array.isArray(detail.reviewers) && detail.reviewers.length > 0) {
          const normalized = [0, 1].map((i) => {
            const reviewer = detail.reviewers![i];
            if (!reviewer) {
              return {
                fullName: '',
                email: '',
                affiliation: '',
                country: '',
                isLocal: i === 0,
              };
            }
            const reviewerType = (reviewer as any)?.type;
            return {
              fullName: reviewer.fullName || '',
              email: reviewer.email || '',
              affiliation: reviewer.affiliation || '',
              country: reviewer.country || '',
              isLocal: reviewerType ? reviewerType === 'Local' : reviewer.isLocal ?? i === 0,
            };
          });
          setReviewers(normalized);
        } else {
          setReviewers([{ fullName: '', email: '', affiliation: '', country: '', isLocal: true }, { fullName: '', email: '', affiliation: '', country: '', isLocal: false }]);
        }
      } catch (e) {
        toast.error('Failed to load post');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const initialFileUrls = useMemo(() => files, [files]);
  const addContributor = () => {
    setContributors(prev => [...prev, { fullName: '', role: '' }]);
  };

  const updateContributor = (index: number, field: string, value: string) => {
    setContributors(prev => prev.map((c, i) => i === index ? { ...c, [field]: value } : c));
  };

  const removeContributor = (index: number) => {
    setContributors(prev => prev.filter((_, i) => i !== index));
  };

  const save = async () => {
    if (!id) return;
    try {
      setSaving(true);
      await put(`/posts/update/${id}`, {
        data: {
          title,
          slug,
          imageUrl,
          abstract,
          excerpt,
          categoryId: categoryId || undefined,
          pdfUrl: pdfUrl || undefined,
          published,
          publishedAt: published ? (publishedAt || new Date().toISOString()) : null,
          contributors: contributors.filter(c => c.fullName && c.role),
          files,
          reviewers,
        },
      });
      toast.success('Post updated');
      navigate('/admin');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async () => {
    if (!id) return;
    if (!confirm('Delete this post permanently?')) return;
    try {
      await del(`/posts/delete/${id}`);
      toast.success('Post deleted');
      navigate('/admin');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to delete');
    }
  };

  if (loading || !post) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[#1E3A8A]">Edit Article</h1>
        <button onClick={deletePost} className="px-3 py-2 bg-red-600 text-white rounded hover:opacity-90">Delete</button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <label className="space-y-1">
          <span className="text-sm text-gray-700">Title</span>
          <input className="border rounded p-2 w-full" value={title} onChange={e => setTitle(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-gray-700">Slug</span>
          <input className="border rounded p-2 w-full" value={slug} onChange={e => setSlug(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-gray-700">Image URL</span>
          <input className="border rounded p-2 w-full" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
        </label>
        <div className="space-y-1">
          <span className="text-sm text-gray-700">Abstract</span>
          <TextEditor value={abstract} onChange={setAbstract} placeholder="Write the article abstract..." />
        </div>
        <label className="space-y-1">
          <span className="text-sm text-gray-700">Excerpt</span>
          <textarea className="border rounded p-2 w-full" value={excerpt} onChange={e => setExcerpt(e.target.value)} />
        </label>

        <label className="space-y-1">
          <span className="text-sm text-gray-700">Category</span>
          <select className="border rounded p-2 w-full" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        <div>
          <span className="text-sm text-gray-700">Files</span>
          <MultiFileUpload
            onFilesChange={() => {}}
            onUploadComplete={(urls) => setFiles(urls)}
            initialUrls={initialFileUrls}
            label="Upload or replace files"
          />
        </div>

        <div>
          <span className="text-sm text-gray-700">Final PDF (optional)</span>
          <MultiFileUpload
            onFilesChange={() => {}}
            onUploadComplete={(urls) => setPdfUrl(urls[0] || null)}
            initialUrls={pdfUrl ? [pdfUrl] : []}
            acceptImages={false}
            label="Upload final PDF"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Contributors</span>
            <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={addContributor}>Add</button>
          </div>
          <div className="space-y-3">
            {contributors.map((c, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-6 gap-2 border rounded p-2">
                <input className="border rounded p-2" placeholder="Full name" value={c.fullName} onChange={e => updateContributor(idx, 'fullName', e.target.value)} />
                <select
                  className="border rounded p-2"
                  value={c.role || ''}
                  onChange={e => updateContributor(idx, 'role', e.target.value)}
                >
                  {(() => {
                    const baseOptions = contributorRoleOptions;
                    const hasRole = c.role && baseOptions.some(opt => opt.value === c.role);
                    const optionsToRender = hasRole || !c.role
                      ? baseOptions
                      : [...baseOptions, { label: c.role, value: c.role }];
                    return optionsToRender.map(option => (
                      <option key={option.value || 'empty'} value={option.value}>
                        {option.label}
                      </option>
                    ));
                  })()}
                </select>
                <input className="border rounded p-2" placeholder="Email" value={c.email || ''} onChange={e => updateContributor(idx, 'email', e.target.value)} />
                <input className="border rounded p-2" placeholder="Affiliation" value={c.affiliation || ''} onChange={e => updateContributor(idx, 'affiliation', e.target.value)} />
                <input className="border rounded p-2" placeholder="ORCID" value={c.orcidId || ''} onChange={e => updateContributor(idx, 'orcidId', e.target.value)} />
                <div className="flex items-center justify-end">
                  <button type="button" className="px-2 py-1 bg-red-100 text-red-600 rounded" onClick={() => removeContributor(idx)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Reviewers (exactly two: one Local, one Foreign)</span>
            <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
              if (reviewers.length >= 2) { toast.error('Exactly two reviewers allowed'); return; }
              setReviewers(prev => [...prev, { fullName: '', email: '', affiliation: '', country: '', isLocal: prev.length === 0 }]);
            }}>Add</button>
          </div>
          <div className="space-y-3">
            {reviewers.map((r, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 border rounded p-2">
                <input className="border rounded p-2" placeholder="Full name" value={r.fullName} onChange={e=> setReviewers(prev=> prev.map((x,i)=> i===idx?{...x,fullName:e.target.value}:x))} />
                <input className="border rounded p-2" placeholder="Email" value={r.email} onChange={e=> setReviewers(prev=> prev.map((x,i)=> i===idx?{...x,email:e.target.value}:x))} />
                <input className="border rounded p-2" placeholder="Affiliation" value={r.affiliation||''} onChange={e=> setReviewers(prev=> prev.map((x,i)=> i===idx?{...x,affiliation:e.target.value}:x))} />
                <input className="border rounded p-2" placeholder="Country" value={r.country} onChange={e=> setReviewers(prev=> prev.map((x,i)=> i===idx?{...x,country:e.target.value}:x))} />
                <select className="border rounded p-2" value={r.isLocal ? 'local':'foreign'} onChange={e=> setReviewers(prev=> prev.map((x,i)=> i===idx?{...x,isLocal:e.target.value==='local'}:x))}>
                  <option value="local">Local</option>
                  <option value="foreign">Foreign</option>
                </select>
              </div>
            ))}
            {reviewers.length === 2 && ((reviewers.filter(x=>x.isLocal).length!==1 || reviewers.filter(x=>!x.isLocal).length!==1) && (
              <p className="text-xs text-red-600">Provide exactly one Local and one Foreign reviewer.</p>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} />
            Published
          </label>
          {published && (
            <input type="datetime-local" className="border rounded p-2" value={publishedAt ? new Date(publishedAt).toISOString().slice(0,16) : ''} onChange={e => setPublishedAt(e.target.value)} />
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" className="px-4 py-2 rounded bg-gray-200" onClick={() => navigate('/admin')}>Cancel</button>
          <button type="button" disabled={saving} className="px-4 py-2 rounded bg-[#1E3A8A] text-white hover:opacity-90" onClick={save}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
};

export default withAuth(AdminPostEdit);


