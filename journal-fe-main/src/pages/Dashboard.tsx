// src/pages/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Filter, MoreHorizontal } from 'lucide-react';
import { withAuth } from '../components/HOC/WithAuth';
import { get, del } from '../utils/api';
import toast from 'react-hot-toast';
import { Pagination } from '../components/shared/Pagination';

// Types based on API response
interface Author {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  location: string;
  orc_id: string;
  role: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Contributor {
  postId: string;
  contributorId: string;
  role: string;
}

interface File {
  id: string;
  url: string;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published: boolean;
  publishedAt: string | null;
  isArchive: boolean;
  pdfUrl: string | null;
  approvedByAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  author: Author;
  category: Category;
  contributors: Contributor[];
  files: File[];
  imageUrl?:string;
}

interface ApiResponse {
  data: Article[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusColor()}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// Helper function to determine article status
const getArticleStatus = (article: Article): string => {
  if (article.published && article.approvedByAdmin) {
    return 'published';
  } else if (!article.approvedByAdmin && !article.published) {
    return 'pending';
  } else if (!article.approvedByAdmin && article.published) {
    return 'rejected';
  }
  return 'pending';
};

// Article Card component
const ArticleCard = ({ article, onDelete }: { 
  article: Article, 
  onDelete: (id: string) => void 
}) => {
  const status = getArticleStatus(article);
  const featuredImage = article.imageUrl

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="h-48 overflow-hidden">
        <img 
          src={featuredImage} 
          alt={article.title} 
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '';
          }}
        />
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <StatusBadge status={status} />
            <span className="ml-2 text-xs text-gray-500">
              {new Date(article.createdAt).toLocaleDateString()}
            </span>
          </div>
          {/* <div className="relative group">
            <button className="p-1 rounded-full hover:bg-gray-100">
              <MoreHorizontal size={16} />
            </button>
            <div className="absolute hidden group-hover:block right-0 mt-1 bg-white shadow-lg rounded-md z-10">
              <button 
                onClick={() => onDelete(article.id)} 
                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
              >
                <Trash2 size={14} className="mr-2" />
                Delete
              </button>
            </div>
          </div> */}
        </div>
        <h3 className="font-bold text-lg mb-1 text-gray-800">{article.title}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 flex-1">{article.excerpt}</p>
        <div className="flex justify-between items-center mt-auto">
          <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-800 rounded-md">
            {article.category.name}
          </span>
          <div className="flex space-x-2">
            <button 
              onClick={() => onDelete(article.id)} 
              className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
              title="Delete"
            >
              <Trash2 size={16} className="text-red-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Pagination component


const Dashboard: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 9;

  // Fetch articles from API
  const fetchArticles = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await get<ApiResponse>('/posts/my-posts', {
        params: {
          page,
          limit
        }
      });
      
      setArticles(response.data);
      setCurrentPage(response.meta.page);
      setTotalPages(response.meta.totalPages);
      setTotalItems(response.meta.totalItems);
    } catch (error) {
      console.error('Error fetching articles:', error);
      toast.error('Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles(currentPage);
  }, [currentPage]);

  // Filter articles based on status (client-side filtering)
  const filteredArticles = articles.filter(article => {
    if (filterStatus === 'all') return true;
    
    const status = getArticleStatus(article);
    return status === filterStatus;
  });


  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this article?')) {
      try {
        await del(`/posts/${id}`);
        toast.success('Article deleted successfully');
        // Refresh the current page
        fetchArticles(currentPage);
      } catch (error) {
        console.error('Error deleting article:', error);
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Articles</h1>
          <p className="text-gray-600 text-sm mt-1">
            {totalItems} article{totalItems !== 1 ? 's' : ''} found
          </p>
        </div>
        <Link to="/add-submission">
          <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            <Plus size={18} className="mr-2" />
            Create New Article
          </button>
        </Link>
      </div>

      {/* Filter */}
      <div className="mb-6 flex justify-end">
        <div className="flex items-center">
          <div className="relative inline-block">
            <div className="flex items-center">
              <Filter size={18} className="text-gray-400 mr-2" />
              <select
                className="block appearance-none bg-white border border-gray-300 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map(article => (
              <ArticleCard
                key={article.id}
                article={article}
                onDelete={handleDelete}
              />
            ))}
          </div>
          
          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500 mb-4">
            {filterStatus === 'all' ? 'No articles found' : `No ${filterStatus} articles found`}
          </p>
          <Link to="/add-submission">
            <button className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
              <Plus size={18} className="mr-2" />
              Create Your First Article
            </button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default withAuth(Dashboard);