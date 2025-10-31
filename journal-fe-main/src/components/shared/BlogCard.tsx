// components/BlogCard.tsx
import React from 'react';
import { Calendar, User, ArrowRight } from 'lucide-react';

interface BlogCardProps {
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  imageUrl: string;
  slug: string;
  size?: 'small' | 'medium' | 'large';
}

const BlogCard: React.FC<BlogCardProps> = ({
  title,
  excerpt,
  date,
  author,
  category,
  imageUrl,
  slug,
  size = 'medium'
}) => {
  const cardSizeClasses = {
    small: 'max-w-xs',
    medium: 'max-w-sm',
    large: 'max-w-md',
  };

  const imageSizeClasses = {
    small: 'h-40',
    medium: 'h-48',
    large: 'h-56',
  };

  const titleSizeClasses = {
    small: 'text-lg',
    medium: 'text-xl',
    large: 'text-2xl',
  };

  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition duration-300 ${cardSizeClasses[size]}`}>
      {/* Image Section */}
      <div className={`${imageSizeClasses[size]} relative overflow-hidden`}>
        <img
          src={imageUrl || "/api/placeholder/800/600"}
          alt={title}
          className="w-full h-full object-cover transition duration-300 hover:scale-105"
        />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
            {category}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5">
        <div className="flex items-center text-gray-500 text-sm mb-3 space-x-4">
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>{date}</span>
          </div>
          <div className="flex items-center">
            <User size={14} className="mr-1" />
            <span>{author}</span>
          </div>
        </div>

        <h3 className={`${titleSizeClasses[size]} font-bold text-gray-800 mb-2 line-clamp-2`}>
          {title}
        </h3>

        <p className="text-gray-600 mb-4 line-clamp-3">
          {excerpt}
        </p>

        <a href={`/blog/${slug}`}>
          <div className="flex items-center text-blue-600 font-medium hover:text-blue-800 transition">
            <span>Read More</span>
            <ArrowRight size={16} className="ml-1" />
          </div>
        </a>
      </div>
    </div>
  );
};

export default BlogCard;