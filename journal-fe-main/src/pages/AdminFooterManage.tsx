import React, { useEffect, useState } from 'react';
import { withAuth } from '../components/HOC/WithAuth';
import { get, post, put, del } from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';

interface FooterContent {
  id: string;
  section: string;
  title?: string;
  content?: string;
  links?: Array<{ label: string; url: string }>;
  socialLinks?: Array<{ platform: string; url: string; icon?: string }>;
  order: number;
}

const AdminFooterManage: React.FC = () => {
  const [footerItems, setFooterItems] = useState<FooterContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState<Partial<FooterContent>>({
    section: 'about',
    title: '',
    content: '',
    order: 0,
  });

  useEffect(() => {
    fetchFooterItems();
  }, []);

  const fetchFooterItems = async () => {
    try {
      setLoading(true);
      const items = await get<FooterContent[]>('/footer');
      setFooterItems(items);
    } catch (error) {
      toast.error('Failed to load footer content');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newItem.section) {
      toast.error('Section is required');
      return;
    }
    try {
      await post('/footer', { data: newItem });
      toast.success('Footer content added');
      setNewItem({ section: 'about', title: '', content: '', order: 0 });
      setShowAddForm(false);
      fetchFooterItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to add content');
    }
  };

  const handleUpdate = async (item: FooterContent) => {
    try {
      await put(`/footer/${item.id}`, { data: item });
      toast.success('Footer content updated');
      setEditingId(null);
      fetchFooterItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update content');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this footer content?')) return;
    try {
      await del(`/footer/${id}`);
      toast.success('Footer content deleted');
      fetchFooterItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete content');
    }
  };

  const addLink = (itemId: string) => {
    setFooterItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, links: [...(item.links || []), { label: '', url: '' }] };
      }
      return item;
    }));
  };

  const updateLink = (itemId: string, linkIndex: number, field: string, value: string) => {
    setFooterItems(prev => prev.map(item => {
      if (item.id === itemId && item.links) {
        const updatedLinks = [...item.links];
        updatedLinks[linkIndex] = { ...updatedLinks[linkIndex], [field]: value };
        return { ...item, links: updatedLinks };
      }
      return item;
    }));
  };

  const removeLink = (itemId: string, linkIndex: number) => {
    setFooterItems(prev => prev.map(item => {
      if (item.id === itemId && item.links) {
        return { ...item, links: item.links.filter((_, i) => i !== linkIndex) };
      }
      return item;
    }));
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#1E3A8A]">Manage Footer</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] text-white rounded hover:opacity-90"
        >
          <Plus size={18} />
          Add Section
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <h3 className="font-semibold mb-3">Add New Footer Section</h3>
          <div className="space-y-3">
            <select
              value={newItem.section}
              onChange={e => setNewItem(prev => ({ ...prev, section: e.target.value }))}
              className="border rounded p-2 w-full"
            >
              <option value="about">About</option>
              <option value="links">Links</option>
              <option value="social">Social</option>
              <option value="content">Content</option>
            </select>
            <input
              placeholder="Title"
              value={newItem.title || ''}
              onChange={e => setNewItem(prev => ({ ...prev, title: e.target.value }))}
              className="border rounded p-2 w-full"
            />
            <textarea
              placeholder="Content"
              value={newItem.content || ''}
              onChange={e => setNewItem(prev => ({ ...prev, content: e.target.value }))}
              className="border rounded p-2 w-full"
              rows={3}
            />
            <input
              type="number"
              placeholder="Order"
              value={newItem.order || 0}
              onChange={e => setNewItem(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
              className="border rounded p-2 w-full"
            />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 px-3 py-2 bg-green-600 text-white rounded">
                Add
              </button>
              <button onClick={() => setShowAddForm(false)} className="px-3 py-2 bg-gray-200 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {footerItems.map(item => (
          <div key={item.id} className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-800">{item.section}</h3>
                {item.title && <p className="text-sm text-gray-600">{item.title}</p>}
              </div>
              <div className="flex gap-2">
                {editingId === item.id ? (
                  <>
                    <button onClick={() => handleUpdate(item)} className="text-green-600">
                      <Save size={18} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-gray-600">
                      <X size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditingId(item.id)} className="text-blue-600">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600">
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {editingId === item.id && (
              <div className="space-y-3 mt-4">
                <input
                  placeholder="Title"
                  value={item.title || ''}
                  onChange={e => setFooterItems(prev => prev.map(i => i.id === item.id ? { ...i, title: e.target.value } : i))}
                  className="border rounded p-2 w-full"
                />
                <textarea
                  placeholder="Content"
                  value={item.content || ''}
                  onChange={e => setFooterItems(prev => prev.map(i => i.id === item.id ? { ...i, content: e.target.value } : i))}
                  className="border rounded p-2 w-full"
                  rows={3}
                />
                {(item.section === 'links' || item.section === 'quicklinks') && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Links</span>
                      <button onClick={() => addLink(item.id)} className="text-sm text-blue-600">+ Add Link</button>
                    </div>
                    {item.links?.map((link, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          placeholder="Label"
                          value={link.label}
                          onChange={e => updateLink(item.id, idx, 'label', e.target.value)}
                          className="border rounded p-2 flex-1"
                        />
                        <input
                          placeholder="URL"
                          value={link.url}
                          onChange={e => updateLink(item.id, idx, 'url', e.target.value)}
                          className="border rounded p-2 flex-1"
                        />
                        <button onClick={() => removeLink(item.id, idx)} className="px-3 py-2 bg-red-100 text-red-600 rounded">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  type="number"
                  placeholder="Order"
                  value={item.order}
                  onChange={e => setFooterItems(prev => prev.map(i => i.id === item.id ? { ...i, order: parseInt(e.target.value) || 0 } : i))}
                  className="border rounded p-2 w-full"
                />
              </div>
            )}

            {editingId !== item.id && (
              <div className="text-sm text-gray-600">
                {item.content && <p>{item.content}</p>}
                {item.links && item.links.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {item.links.map((link, idx) => (
                      <li key={idx}><a href={link.url} className="text-blue-600">{link.label}</a></li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default withAuth(AdminFooterManage);


