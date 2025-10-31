// pages/blog/CategoryListing.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, Filter, Calendar, X, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import BlogCard from '../components/shared/BlogCard';
import Navbar from '../components/layout/Navbar';
import { get } from '../utils/api';
import Footer from '../components/layout/Footer';
import Newsletter from '../components/shared/Newsletter';

interface Author {
  id: string;
  username: string;
  fullName: string;
  email: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  excerpt: string;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  author: Author;
  category: Category;
}

interface ApiResponse {
  data: BlogPost[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

const CategoryBlogListingPage: React.FC = () => {
  const { id: categoryId } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState<string>('');
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  const postsPerPage = 10;

  // Fetch posts from API
  const fetchPosts = async (page: number = 1) => {
    if (!categoryId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await get<ApiResponse>(
        `/posts/category/${categoryId}/published`,
        {
          params: {
            page,
            limit: postsPerPage
          },
          withAuth: false
        }
      );
      
      setPosts(response.data);
      setTotalPages(response.meta.totalPages);
      setTotalItems(response.meta.totalItems);
      
      // Set category name from first post if available
      if (response.data.length > 0) {
        setCategoryName(response.data[0].category.name);
      }
      
    } catch (err: any) {
      setError(err.message || 'Failed to fetch posts');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  // Load posts on component mount and when categoryId or currentPage changes
  useEffect(() => {
    fetchPosts(currentPage);
  }, [categoryId, currentPage]);

  // Update URL params when page changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (currentPage > 1) {
      params.set('page', currentPage.toString());
    } else {
      params.delete('page');
    }
    setSearchParams(params, { replace: true });
  }, [currentPage, setSearchParams]);

  // Get page from URL on component mount
  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get('page') || '1');
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
  }, []);

  // Filter posts based on search term and date range (client-side filtering)
  const filteredPosts = posts.filter(post => {
    // Search term filter
    const matchesSearch = !searchTerm || 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Date range filter
    let matchesDateRange = true;
    if (dateRange.from) {
      const postDate = new Date(post.createdAt);
      const fromDate = new Date(dateRange.from);
      matchesDateRange = matchesDateRange && postDate >= fromDate;
    }
    if (dateRange.to) {
      const postDate = new Date(post.createdAt);
      const toDate = new Date(dateRange.to);
      matchesDateRange = matchesDateRange && postDate <= toDate;
    }
    
    return matchesSearch && matchesDateRange;
  });

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDateRange({ from: '', to: '' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <h3 className="text-xl font-bold text-red-600 mb-4">Error Loading Posts</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition"
              onClick={() => fetchPosts(currentPage)}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <Navbar />

      {/* Page Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {loading ? 'Loading...' : categoryName || 'Category'} Articles
            </h1>
            <p className="text-lg text-blue-100">
              Explore articles and insights in this category.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}

      {/* Results Count */}
      <section className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-600">
            {loading ? (
              <div className="flex items-center">
                <Loader2 className="animate-spin h-4 w-4 mr-2" />
                Loading articles...
              </div>
            ) : (
              <>
                Showing <span className="font-medium">{filteredPosts.length}</span> of{' '}
                <span className="font-medium">{totalItems}</span> articles
              </>
            )}
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
          </div>
        ) : filteredPosts.length > 0 ? (
          <>
            <div className="flex justify-center">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                  <BlogCard
                    key={post.id}
                    title={post.title}
                    excerpt={post.excerpt}
                    date={formatDate(post.createdAt)}
                    author={post.author.fullName}
                    category={post.category.name}
                    imageUrl={post.imageUrl}
                    slug={post.id} // Using ID for the blog detail route
                    size="medium"
                  />
                ))}
              </div>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-12">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`flex items-center justify-center w-10 h-10 rounded-full ${
                      currentPage === 1
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-white text-blue-600 hover:bg-blue-50 border border-gray-300'
                    }`}
                  >
                    <ArrowLeft size={16} />
                  </button>
                  
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let pageNumber;
                    if (totalPages <= 7) {
                      pageNumber = i + 1;
                    } else if (currentPage <= 4) {
                      pageNumber = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      pageNumber = totalPages - 6 + i;
                    } else {
                      pageNumber = currentPage - 3 + i;
                    }
                    
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          currentPage === pageNumber
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-300'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`flex items-center justify-center w-10 h-10 rounded-full ${
                      currentPage === totalPages
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-white text-blue-600 hover:bg-blue-50 border border-gray-300'
                    }`}
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <h3 className="text-xl font-bold text-gray-800 mb-4">No articles found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || dateRange.from || dateRange.to
                ? "We couldn't find any articles matching your search criteria. Try adjusting your filters."
                : "There are no published articles in this category yet."
              }
            </p>
            {(searchTerm || dateRange.from || dateRange.to) && (
              <button
                className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition"
                onClick={resetFilters}
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Newsletter Section */}
<Newsletter/>

      {/* Footer */}
<Footer/>
    </div>
  );
};

export default CategoryBlogListingPage;