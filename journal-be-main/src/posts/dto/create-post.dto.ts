export interface ContributorInput {
  fullName: string;
  email?: string | null;
  affiliation?: string | null;
  orcidId?: string | null;
  profileUrl?: string | null;
  role: string;
}

export interface ReviewerInput {
  fullName: string;
  email: string;
  affiliation?: string | null;
  country: string; // e.g., country name or code
  isLocal: boolean; // true for local reviewer, false for foreign
}

export class CreatePostDto {
  title: string;
  slug: string;
  keywords?:string;
  imageUrl?: string;
  abstract?: string;
  excerpt?: string;
  categoryId: string;
  authorId?: string;
  published?: boolean;
  publishedAt?: Date;
  isArchive?: boolean;
  contributors?: ContributorInput[];
  files?: string[];
  reviewers?: ReviewerInput[];
}
