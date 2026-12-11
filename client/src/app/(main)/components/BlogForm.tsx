"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import Axios from '@/utils/Axios';
import { SummeryApi } from '@/app/common/SummeryApi';
import AxiosToastError from '@/utils/AxiosToastError';
import ImageUploader from '@/app/(admin)/admin/components/ImageUploader';

const RichTextEditor = dynamic(() => import('@/app/(main)/components/UI/RichTextEditor'), { ssr: false });

interface BlogFormProps {
  initialData?: any;
  isEdit?: boolean;
  blogId?: string;
}

const BlogForm: React.FC<BlogFormProps> = ({ initialData, isEdit = false, blogId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    category: '',
    tags: '',
    isPublished: false,
    titleBn: '',
    excerptBn: '',
    contentBn: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        excerpt: initialData.excerpt || '',
        content: initialData.content || '',
        featuredImage: initialData.featuredImage || '',
        category: initialData.category || '',
        tags: initialData.tags?.join(', ') || '',
        isPublished: initialData.isPublished || false,
        titleBn: initialData.titleBn || '',
        excerptBn: initialData.excerptBn || '',
        contentBn: initialData.contentBn || '',
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.content) {
      toast.error('Title and content are required');
      return;
    }
    const tagsArray = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const payload = {
      title: form.title,
      excerpt: form.excerpt || undefined,
      content: form.content,
      featuredImage: form.featuredImage || undefined,
      category: form.category || undefined,
      tags: tagsArray,
      isPublished: form.isPublished,
      // Sent as-is so clearing a Bangla field removes it on update.
      titleBn: form.titleBn,
      excerptBn: form.excerptBn,
      contentBn: form.contentBn,
    };

    try {
      setLoading(true);
      let response;
      if (isEdit && blogId) {
        response = await Axios({
          ...SummeryApi.updateBlog,
          data: { id: blogId, ...payload },
        });
      } else {
        response = await Axios({
          ...SummeryApi.createBlog,
          data: payload,
        });
      }
      if (response.data?.success) {
        toast.success(isEdit ? 'Blog updated successfully' : 'Blog created successfully');
        router.push('/admin/blogs');
      } else {
        toast.error(response.data?.message || 'Operation failed');
      }
    } catch (error) {
      AxiosToastError(error);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-primary-hover rounded-lg px-3 py-2 text-title focus:outline-none focus:ring-2 focus:ring-accent-light focus:border-accent-light";
  const labelClass = "block font-medium mb-1 text-title";

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="font-secondary text-2xl text-title mb-6">{isEdit ? 'Edit story' : 'Create new story'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Title *</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Excerpt (short description)</label>
          <textarea
            name="excerpt"
            rows={2}
            value={form.excerpt}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Content *</label>
          <RichTextEditor value={form.content} onChange={(html) => setForm(prev => ({ ...prev, content: html }))} />
        </div>
        <div>
          <label className={labelClass}>Featured Image</label>
          <div className="flex items-center gap-3">
            {form.featuredImage && (
              <img src={form.featuredImage} alt="Featured" className="w-20 h-20 object-cover rounded-lg border border-primary-hover" />
            )}
            <ImageUploader
              onUploaded={(url) => setForm(prev => ({ ...prev, featuredImage: url }))}
              label={form.featuredImage ? 'Replace image' : 'Upload image'}
            />
            {form.featuredImage && (
              <button
                type="button"
                onClick={() => setForm(prev => ({ ...prev, featuredImage: '' }))}
                className="text-red-600 text-sm font-medium"
              >
                Remove
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Category</label>
            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g., Candle care, Gifting"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tags (comma separated)</label>
            <input
              type="text"
              name="tags"
              value={form.tags}
              onChange={handleChange}
              placeholder="candles, gifting, studio"
              className={inputClass}
            />
          </div>
        </div>
        <div className="border border-primary-hover rounded-lg p-4 space-y-4">
          <div>
            <h3 className="font-semibold text-title">Bangla version (optional)</h3>
            <p className="text-sm text-paragraph">Shown to visitors who pick বাংলা or a regional language. Leave blank to show the English text.</p>
          </div>
          <div>
            <label className={labelClass}>Title (বাংলা)</label>
            <input type="text" name="titleBn" value={form.titleBn} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Excerpt (বাংলা)</label>
            <textarea name="excerptBn" value={form.excerptBn} onChange={handleChange} rows={3} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Content (বাংলা)</label>
            <RichTextEditor value={form.contentBn} onChange={(html) => setForm(prev => ({ ...prev, contentBn: html }))} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isPublished"
            id="isPublished"
            checked={form.isPublished}
            onChange={handleChange}
            className="accent-secondary"
          />
          <label htmlFor="isPublished" className="text-title">Publish immediately</label>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-secondary text-secondary-light px-6 py-2 rounded-lg font-medium hover:bg-secondary-hover transition-colors disabled:opacity-60"
          >
            {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update story' : 'Create story')}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-primary-hover text-title px-6 py-2 rounded-lg font-medium hover:bg-primary transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BlogForm;