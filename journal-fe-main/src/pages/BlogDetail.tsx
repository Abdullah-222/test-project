// src/pages/BlogDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  Heart, 
  Share2, 
  Bookmark,
  Edit2,
  Trash2,
  User,
  Download,
  Tag,
  Building2
} from 'lucide-react';
import { getPostDetail, type PostDetail } from '../services/postService';

const BlogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchPost = async () => {
      if (!id) {
        setError('Post ID is required');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const postData = await getPostDetail(id);
        setPost(postData);
        setError(null);
      } catch (err) {
        console.error('Error fetching post:', err);
        setError('Failed to load post details');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPost();
  }, [id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPdfFile = () => {
    return post?.files?.find(file => file.url.toLowerCase().includes('.pdf'));
  };

  const handleDownloadPdf = () => {
    const pdfFile = getPdfFile();
    if (pdfFile) {
      window.open(pdfFile.url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center">
        <div className="animate-pulse text-center">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-12"></div>
          <div className="h-64 bg-gray-200 rounded w-full mb-6"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6 mb-2"></div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-800">
          {error || 'Post not found'}
        </h2>
        <p className="mt-2 text-gray-600">
          {error || "The post you're looking for doesn't exist or has been removed."}
        </p>
        <Link to="/dashboard" className="mt-4 inline-block text-blue-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }
  
  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      
      {/* Post Header */}
      <div className="w-full bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Status Badge */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              post.published 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {post.published ? 'Published' : 'Draft'}
            </span>
            
            {post.approvedByAdmin && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Admin Approved
              </span>
            )}
            
            {post.isArchive && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                Archived
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          
          <div className="flex flex-wrap items-center text-sm text-gray-600 mb-6">
            <div className="flex items-center mr-6 mb-2">
              <User size={16} className="mr-2" />
              <span>{post.author.fullName}</span>
            </div>
            <div className="flex items-center mr-6 mb-2">
              <Calendar size={16} className="mr-2" />
              <span>{formatDate(post.createdAt)}</span>
            </div>
            {post.publishedAt && (
              <div className="flex items-center mr-6 mb-2">
                <Calendar size={16} className="mr-2" />
                <span>Published: {formatDate(post.publishedAt)}</span>
              </div>
            )}
            <div className="flex items-center mr-6 mb-2">
              <Tag size={16} className="mr-2" />
              <span>{post.category.name}</span>
            </div>
          </div>
          
          <p className="text-lg text-gray-700 mb-6">{post.excerpt}</p>
        </div>
      </div>
      
      {/* Featured Image */}
{post.imageUrl && (
  <div className="max-w-7xl mx-auto px-4 -mt-6">
    <div className="w-full h-72 sm:h-96 rounded-xl overflow-hidden shadow-md relative">
      <img
        src={post.imageUrl}
        alt={post.title}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    </div>
  </div>
)}
      
      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
              {/* Abstract Section */}
              {post.abstract && (
                <div className="mb-8 p-6 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Abstract</h3>
                  <div 
                    className="text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: post.abstract }}
                  />
                </div>
              )}

              {/* Main Content - Since we don't have content field, we'll show the excerpt */}
              {/* <div className="prose prose-lg max-w-none">
                <p className="text-gray-800 font-semibold leading-relaxed text-lg">
                  {post.excerpt}
                </p>
              </div> */}

            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* PDF Download */}
              {getPdfFile() && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Download</h3>
                  <button
                    onClick={handleDownloadPdf}
                    className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Download size={18} />
                    <span>Download PDF</span>
                  </button>
                </div>
              )}

              {/* Post Details */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Details</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-600">Category:</span>
                    <span className="ml-2 text-gray-800">{post.category.name}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-600">Created:</span>
                    <span className="ml-2 text-gray-800">{formatDate(post.createdAt)}</span>
                  </div>
                  {post.updatedAt !== post.createdAt && (
                    <div>
                      <span className="font-medium text-gray-600">Updated:</span>
                      <span className="ml-2 text-gray-800">{formatDate(post.updatedAt)}</span>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-600">Status:</span>
                    <span className={`ml-2 ${post.published ? 'text-green-600' : 'text-yellow-600'}`}>
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
            {/* Contributors Section */}
      {post.contributors && post.contributors.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Contributors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {post.contributors.map((contributor) => (
                <div key={contributor.contributorId} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold">
                    {contributor.contributor.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{contributor.contributor.fullName}</h4>
                    <p className="text-sm text-gray-600">{contributor.role}</p>
                    <div className="text-xs text-gray-500 mt-1">
                      <p>{contributor.contributor.email}</p>
                      {contributor.contributor.affiliation && (
                        <p className="flex items-center mt-1">
                          <Building2 size={12} className="mr-1" />
                          {contributor.contributor.affiliation}
                        </p>
                      )}
                      {contributor.contributor.profileUrl && (
                        <a 
                          href={contributor.contributor.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Profile
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Author Section */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start">
            <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold mb-4 sm:mb-0 sm:mr-6">
              {post.author.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{post.author.fullName}</h3>
              <p className="text-sm text-gray-500 mb-3">
                @{post.author.username} • {post.author.role}
              </p>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Email:</strong> {post.author.email}</p>
                <p><strong>Location:</strong> {post.author.location}</p>
                {post.author.orc_id && (
                  <p><strong>ORCID:</strong> {post.author.orc_id}</p>
                )}
                <p><strong>Phone:</strong> {post.author.phoneNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default BlogDetail;