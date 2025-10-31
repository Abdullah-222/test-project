import React, { useEffect, useState } from 'react';
import { withAuth } from '../components/HOC/WithAuth';
import { get, post, put, del } from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';

interface NavigationItem {
  id: string;
  label: string;
  url: string;
  order: number;
  isActive: boolean;
}

const AdminNavigationManage: React.FC = () => {
  const [navItems, setNavItems] = useState<NavigationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ label: '', url: '', order: 0, isActive: true });
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchNavItems();
  }, []);

  const fetchNavItems = async () => {
    try {
      setLoading(true);
      const items = await get<NavigationItem[]>('/navigation/admin');
      setNavItems(items);
    } catch (error) {
      toast.error('Failed to load navigation items');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newItem.label || !newItem.url) {
      toast.error('Label and URL are required');
      return;
    }
    try {
      await post('/navigation', { data: newItem });
      toast.success('Navigation item added');
      setNewItem({ label: '', url: '', order: 0, isActive: true });
      setShowAddForm(false);
      fetchNavItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to add item');
    }
  };

  const handleUpdate = async (item: NavigationItem) => {
    try {
      await put(`/navigation/${item.id}`, { data: item });
      toast.success('Navigation item updated');
      setEditingId(null);
      fetchNavItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update item');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this navigation item?')) return;
    try {
      await del(`/navigation/${id}`);
      toast.success('Navigation item deleted');
      fetchNavItems();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete item');
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#1E3A8A]">Manage Navigation</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] text-white rounded hover:opacity-90"
        >
          <Plus size={18} />
          Add Item
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
          <h3 className="font-semibold mb-3">Add New Navigation Item</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              placeholder="Label"
              value={newItem.label}
              onChange={e => setNewItem(prev => ({ ...prev, label: e.target.value }))}
              className="border rounded p-2"
            />
            <input
              placeholder="URL"
              value={newItem.url}
              onChange={e => setNewItem(prev => ({ ...prev, url: e.target.value }))}
              className="border rounded p-2"
            />
            <input
              type="number"
              placeholder="Order"
              value={newItem.order}
              onChange={e => setNewItem(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
              className="border rounded p-2"
            />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 px-3 py-2 bg-green-600 text-white rounded">
                <Save size={16} />
              </button>
              <button onClick={() => setShowAddForm(false)} className="px-3 py-2 bg-gray-200 rounded">
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Label</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {navItems.map(item => (
              <tr key={item.id}>
                <td className="px-4 py-3">
                  {editingId === item.id ? (
                    <input
                      value={item.label}
                      onChange={e => setNavItems(prev => prev.map(i => i.id === item.id ? { ...i, label: e.target.value } : i))}
                      className="border rounded p-1 w-full"
                    />
                  ) : (
                    <span>{item.label}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === item.id ? (
                    <input
                      value={item.url}
                      onChange={e => setNavItems(prev => prev.map(i => i.id === item.id ? { ...i, url: e.target.value } : i))}
                      className="border rounded p-1 w-full"
                    />
                  ) : (
                    <span className="text-gray-600">{item.url}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === item.id ? (
                    <input
                      type="number"
                      value={item.order}
                      onChange={e => setNavItems(prev => prev.map(i => i.id === item.id ? { ...i, order: parseInt(e.target.value) || 0 } : i))}
                      className="border rounded p-1 w-20"
                    />
                  ) : (
                    <span>{item.order}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === item.id ? (
                    <input
                      type="checkbox"
                      checked={item.isActive}
                      onChange={e => setNavItems(prev => prev.map(i => i.id === item.id ? { ...i, isActive: e.target.checked } : i))}
                    />
                  ) : (
                    <span className={item.isActive ? 'text-green-600' : 'text-gray-400'}>{item.isActive ? 'Yes' : 'No'}</span>
                  )}
                </td>
                <td className="px-4 py-3">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default withAuth(AdminNavigationManage);


