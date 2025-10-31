import React from 'react';
import { ArrowRight } from 'lucide-react';
import BlogCard from '../components/shared/BlogCard';
import Newsletter from '../components/shared/Newsletter';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';

// Mock data for demonstration
const featuredPost = {
  title: "The Future of Web Development: Trends to Watch in 2025",
  excerpt: "Discover the latest technologies and methodologies that are shaping the future of web development. From AI-driven interfaces to new frameworks designed for performance.",
  date: "May 5, 2025",
  author: "Jane Smith",
  category: "Tech Trends",
  imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbDgESn9S9Yj8sHdE531aTyhWUjefuTOqAAw&s",
  slug: "future-web-development-2025"
};

const latestPosts = [
  {
    title: "How to Build Scalable React Applications with TypeScript",
    excerpt: "Learn the best practices for building large-scale React applications using TypeScript, state management techniques, and efficient component architecture.",
    date: "May 4, 2025",
    author: "Alex Rodriguez",
    category: "React",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "scalable-react-typescript"
  },
  {
    title: "A Comprehensive Guide to CSS Grid and Flexbox",
    excerpt: "Master modern CSS layout techniques with this in-depth guide. Learn when to use Grid versus Flexbox and how to create responsive designs with ease.",
    date: "May 3, 2025",
    author: "Michelle Chen",
    category: "CSS",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "css-grid-flexbox-guide"
  },
  {
    title: "Implementing Serverless Architecture for Web Applications",
    excerpt: "Explore the benefits of serverless architecture and how it can reduce costs while improving scalability for your web applications.",
    date: "May 2, 2025",
    author: "Raj Patel",
    category: "Backend",
    imageUrl: "https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1",
    slug: "serverless-architecture-guide"
  }
];

const popularCategories = [
  { name: "JavaScript", count: 24, slug: "javascript" },
  { name: "React", count: 18, slug: "react" },
  { name: "UX Design", count: 12, slug: "ux-design" },
  { name: "Backend", count: 9, slug: "backend" },
  { name: "Career", count: 8, slug: "career" }
];

const BlogHomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
<Navbar/>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0 md:pr-8">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                Insights & Knowledge for Modern Developers
              </h1>
              <p className="text-lg md:text-xl mb-6 text-blue-100">
                Stay up-to-date with the latest web development trends, tutorials, and best practices. Learn from experts and enhance your skills.
              </p>
              <div className="flex space-x-4">
                <a href="/blog">
                  <button className="bg-white text-blue-600 px-6 py-3 rounded-full font-medium hover:bg-blue-50 transition">
                    Explore Articles
                  </button>
                </a>
                <a href="/newsletter">
                  <button className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-full font-medium hover:bg-white hover:bg-opacity-10 transition">
                    Join Newsletter
                  </button>
                </a>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <img 
                src="https://i0.wp.com/plant.pk/wp-content/uploads/2023/12/snake.webp?fit=800%2C800&ssl=1" 
                alt="Hero illustration" 
                className="rounded-lg shadow-xl"
                width={500}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Featured Post</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Image wrapper with fixed aspect ratio */}
          <div className="w-full h-96 overflow-hidden rounded-xl shadow-md">
            <img
              src={featuredPost.imageUrl}
              alt={featuredPost.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full mb-4 inline-block">
              {featuredPost.category}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              {featuredPost.title}
            </h3>
            <p className="text-gray-600 mb-4 text-lg">
              {featuredPost.excerpt}
            </p>
            <div className="flex items-center text-gray-500 text-sm mb-6 space-x-4">
              <span>By {featuredPost.author}</span>
              <span>•</span>
              <span>{featuredPost.date}</span>
            </div>
            <a href={`/blog/${featuredPost.slug}`}>
              <button className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition flex items-center">
                <span>Read Full Article</span>
                <ArrowRight size={16} className="ml-2" />
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* Latest Articles */}
      <section className="container mx-auto px-4 py-12 bg-white">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Latest Articles</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {latestPosts.map((post, index) => (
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
        <div className="flex justify-center mt-12">
          <a href="/blog">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition flex items-center">
              <span>View All Articles</span>
              <ArrowRight size={16} className="ml-2" />
            </button>
          </a>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Popular Categories</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {popularCategories.map((category, index) => (
            <a key={index} href={`/categories/${category.slug}`}>
              <div className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition text-center">
                <h3 className="font-bold text-gray-800">{category.name}</h3>
                <p className="text-sm text-gray-500">{category.count} articles</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <Newsletter />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default BlogHomePage;
