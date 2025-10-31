// pages/blog/listing.tsx
import React, { useState } from 'react';
import { Search, Filter, Calendar, X, ArrowRight, ArrowLeft } from 'lucide-react';
import BlogCard from '../components/shared/BlogCard';
import Navbar from '../components/layout/Navbar';

// Mock data for demonstration
const allPosts = [
  {
    title: "The Future of Web Development: Trends to Watch in 2025",
    excerpt: "Discover the latest technologies and methodologies that are shaping the future of web development. From AI-driven interfaces to new frameworks designed for performance.",
    date: "May 5, 2025",
    author: "Jane Smith",
    category: "Tech Trends",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "How to Build Scalable React Applications with TypeScript",
    excerpt: "Learn the best practices for building large-scale React applications using TypeScript, state management techniques, and efficient component architecture.",
    date: "May 4, 2025",
    author: "Alex Rodriguez",
    category: "React",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "A Comprehensive Guide to CSS Grid and Flexbox",
    excerpt: "Master modern CSS layout techniques with this in-depth guide. Learn when to use Grid versus Flexbox and how to create responsive designs with ease.",
    date: "May 3, 2025",
    author: "Michelle Chen",
    category: "CSS",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "Implementing Serverless Architecture for Web Applications",
    excerpt: "Explore the benefits of serverless architecture and how it can reduce costs while improving scalability for your web applications.",
    date: "May 2, 2025",
    author: "Raj Patel",
    category: "Backend",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "Mastering State Management in React with Redux Toolkit",
    excerpt: "Learn how to effectively manage complex application state using Redux Toolkit, with practical examples and best practices.",
    date: "April 30, 2025",
    author: "Sarah Johnson",
    category: "React",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "Building Accessible Web Applications: A Complete Guide",
    excerpt: "Understand the importance of web accessibility and learn practical techniques to make your applications usable by everyone.",
    date: "April 28, 2025",
    author: "David Lee",
    category: "Accessibility",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "Introduction to GraphQL: A REST Alternative",
    excerpt: "Discover how GraphQL can transform your API strategy with its flexible query language and efficient data fetching capabilities.",
    date: "April 25, 2025",
    author: "Priya Sharma",
    category: "API",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"
  },
  {
    title: "Optimizing Website Performance: Tips and Techniques",
    excerpt: "Learn essential strategies to improve your website's loading speed, responsiveness, and overall performance metrics.",
    date: "April 22, 2025",
    author: "Carlos Mendez",
    category: "Performance",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  },
  {
    title: "Getting Started with WebAssembly for JavaScript Developers",
    excerpt: "Explore how WebAssembly can supercharge your web applications with near-native performance while working alongside JavaScript.",
    date: "April 20, 2025",
    author: "Emma Wilson",
    category: "WebAssembly",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "blog-detail"

  }
];

const categories = [
  { name: "All Categories", slug: "all" },
  { name: "React", slug: "react" },
  { name: "CSS", slug: "css" },
  { name: "Backend", slug: "backend" },
  { name: "API", slug: "api" },
  { name: "Performance", slug: "performance" },
  { name: "Tech Trends", slug: "tech-trends" },
  { name: "Accessibility", slug: "accessibility" },
  { name: "WebAssembly", slug: "webassembly" }
];

const BlogListingPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [currentPage, setCurrentPage] = useState(1);
  
  const postsPerPage = 6;

  // Filter posts based on search term, category, and date range
  const filteredPosts = allPosts.filter(post => {
    // Search term filter
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Category filter
    const matchesCategory = selectedCategory === 'all' || post.category.toLowerCase() === selectedCategory.toLowerCase();
    
    // Date range filter
    let matchesDateRange = true;
    if (dateRange.from) {
      const postDate = new Date(post.date);
      const fromDate = new Date(dateRange.from);
      matchesDateRange = matchesDateRange && postDate >= fromDate;
    }
    if (dateRange.to) {
      const postDate = new Date(post.date);
      const toDate = new Date(dateRange.to);
      matchesDateRange = matchesDateRange && postDate <= toDate;
    }
    
    return matchesSearch && matchesCategory && matchesDateRange;
  });

  // Pagination logic
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setDateRange({ from: '', to: '' });
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}

<Navbar/>
      {/* Page Header */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Blog Articles
            </h1>
            <p className="text-lg text-blue-100">
              Explore our collection of articles, tutorials, and insights on web development, design, and technology.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search articles, topics, or authors..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            
            {/* Category Dropdown */}
            <div className="w-full md:w-64">
              <select
                className="block w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
              >
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Filter Button */}
            <button
              className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-5 w-5 mr-2" />
              <span>Filters</span>
            </button>
            
            {/* Reset Button - only shown when filters are applied */}
            {(searchTerm || selectedCategory !== 'all' || dateRange.from || dateRange.to) && (
              <button
                className="flex items-center justify-center px-4 py-2 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition"
                onClick={resetFilters}
              >
                <X className="h-5 w-5 mr-2" />
                <span>Reset</span>
              </button>
            )}
          </div>
          
          {/* Date Range Filters - shown when filter button is clicked */}
          {showFilters && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Filter by Date</h3>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Published After</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={dateRange.from}
                      onChange={(e) => {
                        setDateRange({...dateRange, from: e.target.value});
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Published Before</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={dateRange.to}
                      onChange={(e) => {
                        setDateRange({...dateRange, to: e.target.value});
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results Count & Sort */}
      <section className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-600">
            Showing <span className="font-medium">{filteredPosts.length}</span> articles
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="container mx-auto px-4 py-8">
        {filteredPosts.length > 0 ? (
          <><div className="flex justify-center">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {currentPosts.map((post, index) => (
                <BlogCard
                  key={index}
                  title={post.title}
                  excerpt={post.excerpt}
                  date={post.date}
                  author={post.author}
                  category={post.category}
                  imageUrl={post.imageUrl}
                  slug={post.slug}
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
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                    <button
                      key={number}
                      onClick={() => handlePageChange(number)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        currentPage === number
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-blue-50 border border-gray-300'
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  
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
              We couldn't find any articles matching your search criteria. Try adjusting your filters or search terms.
            </p>
            <button
              className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition"
              onClick={resetFilters}
            >
              Clear All Filters
            </button>
          </div>
        )}
      </section>

      {/* Newsletter Section */}
      <section className="bg-gray-100 py-12">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 md:p-12">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Never Miss an Article
              </h2>
              <p className="text-blue-100 mb-6">
                Subscribe to our newsletter and get the latest articles directly in your inbox.
              </p>
              <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 justify-center">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="rounded-full px-6 py-3 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button className="bg-white text-blue-600 px-6 py-3 rounded-full font-medium hover:bg-blue-50 transition">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">DevBlog</h3>
              <p className="text-gray-400">
                A community of developers sharing knowledge and exploring the latest in web development.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><a href="/" className="text-gray-400 hover:text-white transition">Home</a></li>
                <li><a href="/blog" className="text-gray-400 hover:text-white transition">All Articles</a></li>
                <li><a href="/categories" className="text-gray-400 hover:text-white transition">Categories</a></li>
                <li><a href="/about" className="text-gray-400 hover:text-white transition">About Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Categories</h4>
              <ul className="space-y-2">
                {categories.slice(1, 5).map((category, index) => (
                  <li key={index}>
                    <a href={`/categories/${category.slug}`} className="text-gray-400 hover:text-white transition">
                      {category.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Connect With Us</h4>
              <div className="flex space-x-4 mb-4">
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <span className="sr-only">Twitter</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <span className="sr-only">GitHub</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"></path>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <span className="sr-only">LinkedIn</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path>
                  </svg>
                </a>
              </div>
              <p className="text-gray-400">
                © 2025 DevBlog. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BlogListingPage;