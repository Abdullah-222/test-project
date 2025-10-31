// services/postService.ts
import { get, put } from '../utils/api';

export interface Contributor {
  postId: string;
  contributorId: string;
  role: string;
  contributor: {
    id: string;
    fullName: string;
    email: string;
    affiliation: string;
    orcidId: string;
    profileUrl: string;
    createdAt: string;
  };
}

export interface PostFile {
  id: string;
  url: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface Author {
  id: string;
  createdAt: string;
  updatedAt: string;
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phoneNumber: string;
  location: string;
  orc_id: string;
  role: string;
  lastLogin: string;
}

export interface PostDetail {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  excerpt: string;
  abstract: string;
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
  files: PostFile[];
  reviewers?: Array<{
    fullName: string;
    email: string;
    affiliation?: string | null;
    country: string;
    isLocal: boolean;
  }>;
}

export const getPostDetail = async (id: string): Promise<PostDetail> => {
  try {
    const response = await get<PostDetail>(`/posts/details/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching post detail:', error);
    throw error;
  }
};

export const archivePost = async (id: string, archive: boolean): Promise<void> => {
  try {
    await put(`/posts/${id}/archive`, {
      data: {
        archive: archive.toString()
      }
    });
  } catch (error) {
    console.error('Error archiving/unarchiving post:', error);
    throw error;
  }
};