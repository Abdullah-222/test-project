// src/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Eye, Trash2, CheckCircle, Download, Archive, ArchiveRestore, X, User, Calendar, Tag, Pencil } from 'lucide-react';
import { withAuth } from '../components/HOC/WithAuth';
import { get, del, put } from '../utils/api';
import { archivePost } from '../services/postService';
import toast from 'react-hot-toast';
import { Pagination } from '../components/shared/Pagination';
import MultiFileUpload from '../components/shared/FileUpload';
import { useNavigate } from 'react-router-dom';

const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusColor()}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const getArticleStatus = (article: any): string => {
  if (article.archived) return 'archived';
  if (article.published && article.approvedByAdmin) return 'published';
  if (!article.approvedByAdmin && !article.published) return 'pending';
  if (!article.approvedByAdmin && article.published) return 'rejected';
  return 'pending';
};

const AdminDashboard: React.FC = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archiveAction, setArchiveAction] = useState<'archive' | 'unarchive'>('archive');
  const [pdfFileUrl, setPdfFileUrl] = useState<string | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [approveChecked, setApproveChecked] = useState(false);
  const limit = 10;

  const fetchArticles = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await get<any>('/posts/all', { params: { page, limit }, withAuth: true });
      setArticles(response.data);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
    } catch (error) {
      toast.error('Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchArticles(currentPage); }, [currentPage]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this article?')) {
      try {
        await del(`/posts/delete/${id}`);
        toast.success('Article deleted successfully');
        fetchArticles(currentPage);
      } catch (error) {
        toast.error('Failed to delete article');
      }
    }
  };

  const handleApprove = async () => {
    if (!selectedArticle || !approveChecked) return;

    try {
      await put(`/posts/${selectedArticle.id}/approve`, {
        data: {
          approvedByAdmin: true,
          ...(pdfFileUrl ? { pdfUrl: pdfFileUrl } : {}),
        },
      });

      toast.success('Article approved successfully');
      setShowApproveModal(false);
      setSelectedArticle(null);
      setPdfFileUrl(null);
      setPdfFile(null);
      setApproveChecked(false);
      fetchArticles(currentPage);
    } catch (error) {
      toast.error('Failed to approve article');
    }
  };

  const handleArchiveAction = async () => {
    if (!selectedArticle) return;

    try {
      const shouldArchive = archiveAction === 'archive';
      await archivePost(selectedArticle.id, shouldArchive);
      
      const successMessage = shouldArchive 
        ? 'Article archived successfully' 
        : 'Article unarchived successfully';
      
      toast.success(successMessage);
      setShowArchiveModal(false);
      setSelectedArticle(null);
      fetchArticles(currentPage);
    } catch (error) {
      const errorMessage = archiveAction === 'archive' 
        ? 'Failed to archive article' 
        : 'Failed to unarchive article';
      toast.error(errorMessage);
    }
  };

  const openArchiveModal = (article: any, action: 'archive' | 'unarchive') => {
    setSelectedArticle(article);
    setArchiveAction(action);
    setShowArchiveModal(true);
  };

  if (loading) {
    return <div className="flex justify-center p-8">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3A8A]"></div>
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Admin Quick Actions */}
      <div className="mb-6 flex gap-4">
        <button
          onClick={() => navigate('/admin/navigation')}
          className="px-4 py-2 bg-[#1E3A8A] text-white rounded hover:opacity-90"
        >
          Manage Navigation
        </button>
        <button
          onClick={() => navigate('/admin/footer')}
          className="px-4 py-2 bg-[#1E3A8A] text-white rounded hover:opacity-90"
        >
          Manage Footer
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {articles.map(article => (
              <tr key={article.id} className={article.archived ? 'bg-gray-50 opacity-75' : ''}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {article.author.username}
                </td>
                <td className="px-6 py-4 max-w-xs text-sm text-gray-900 truncate">{article.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {article.category.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={getArticleStatus(article)} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-4">
                  <button
                    onClick={() => navigate(`/admin/posts/${article.id}`)}
                    className="text-indigo-600 hover:text-indigo-900"
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedArticle(article);
                      setShowDetailsModal(true);
                    }}
                    className="text-[#1E3A8A] hover:text-blue-900"
                    title="View Details"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedArticle(article);
                      setShowApproveModal(true);
                    }}
                    className="text-green-600 hover:text-green-900 disabled:text-gray-400 disabled:cursor-not-allowed"
                    disabled={article.published === true || article.archived === true}
                    title="Approve Article"
                  >
                    <CheckCircle size={18} />
                  </button>
                  <button
                    onClick={() => openArchiveModal(article, article.archived ? 'unarchive' : 'archive')}
                    className={`${article.archived ? 'text-[#1E3A8A] hover:text-blue-900' : 'text-orange-600 hover:text-orange-900'}`}
                    title={article.archived ? 'Unarchive Article' : 'Archive Article'}
                  >
                    {article.archived ? <ArchiveRestore size={18} /> : <Archive size={18} />}
                  </button>
                  <button
                    onClick={() => handleDelete(article.id)}
                    className="text-red-600 hover:text-red-900"
                    title="Delete Article"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Details Modal */}
      {showDetailsModal && selectedArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{selectedArticle.title}</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Metadata Section */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <User size={16} className="mr-2" />
                  <span>{selectedArticle.author.fullName}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar size={16} className="mr-2" />
                  <span>{new Date(selectedArticle.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Tag size={16} className="mr-2" />
                  <span>{selectedArticle.category.name}</span>
                </div>
                <StatusBadge status={getArticleStatus(selectedArticle)} />
              </div>
            </div>

            {/* Abstract Section */}
            {selectedArticle.abstract && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h3 className="text-lg font-semibold mb-2">Abstract</h3>
                <p className="text-gray-700">{selectedArticle.abstract}</p>
              </div>
            )}

            {/* Files Section */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Attached Files</h3>
              <div className="space-y-2">
                {selectedArticle.files.map((file: any, index: any) => (
                  <a
                    key={index}
                    href={file.url}
                    download
                    className="flex items-center text-blue-600 hover:underline p-2 bg-gray-50 rounded"
                  >
                    <Download size={16} className="mr-2" />
                    File {index + 1} - {file.url.split('/').pop()}
                  </a>
                ))}
              </div>
            </div>

            {/* Contributors Section */}
            {selectedArticle.contributors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Contributors</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedArticle.contributors.map((contributor: any, index: any) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User size={16} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{contributor.contributor?.fullName}</p>
                          <p className="text-sm text-gray-600">{contributor.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Author Details */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Author Information</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Email:</span> {selectedArticle.author.email}</p>
                <p><span className="font-medium">Affiliation:</span> {selectedArticle.author.location}</p>
                <p><span className="font-medium">ORCID:</span> {selectedArticle.author.orc_id}</p>
                <p><span className="font-medium">Last Login:</span> 
                  {new Date(selectedArticle.author.lastLogin).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Approve Article</h2>
            
            {/* PDF Upload Section */}
            <MultiFileUpload
              label="Upload Final PDF Version"
              acceptImages={false}
              uploadEndpoint="/files/upload"
              onUploadComplete={(urls) => {
                if (urls.length > 0) {
                  setPdfFileUrl(urls[0]);
                }
              }}
              onFilesChange={(files) => {
                if (files.length > 0) {
                  setPdfFile(files[0]);
                }
              }}
              initialUrls={selectedArticle.pdfUrl ? [selectedArticle.pdfUrl] : []}
            />

            {/* Approval Confirmation */}
            <label className="flex items-center space-x-2 mb-6">
              <input
                type="checkbox"
                checked={approveChecked}
                onChange={(e) => setApproveChecked(e.target.checked)}
                className="form-checkbox h-4 w-4"
              />
              <span>I confirm this article meets all publication standards</span>
            </label>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setSelectedArticle(null);
                  setPdfFileUrl(null);
                  setPdfFile(null);
                  setApproveChecked(false);
                }}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={!approveChecked}
                className="px-4 py-2 bg-[#1E3A8A] text-white rounded hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Approve Article
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Archive/Unarchive Modal */}
      {showArchiveModal && selectedArticle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {archiveAction === 'archive' ? 'Archive Article' : 'Unarchive Article'}
            </h2>
            
            <div className="mb-6">
              <p className="text-gray-700">
                {archiveAction === 'archive' 
                  ? `Are you sure you want to archive "${selectedArticle.title}"? Archived articles will be hidden from public view but can be restored later.`
                  : `Are you sure you want to unarchive "${selectedArticle.title}"? This will make the article visible again based on its publication status.`
                }
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setShowArchiveModal(false);
                  setSelectedArticle(null);
                }}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleArchiveAction}
                className={`px-4 py-2 text-white rounded hover:opacity-90 ${
                  archiveAction === 'archive' 
                    ? 'bg-orange-600 hover:bg-orange-700' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {archiveAction === 'archive' ? 'Archive' : 'Unarchive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default withAuth(AdminDashboard);