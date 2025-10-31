// src/pages/CreateSubmission.tsx
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import Input from '../components/shared/Input';
import Dropdown from '../components/shared/DropDown';
import TextEditor from '../components/shared/TextEditor';
import ImageUpload from '../components/shared/ImageUpload';
import MultiFileUpload from '../components/shared/FileUpload';
import { validateWithSchema } from '../utils/ValidateForm';
import { createHandleChange, type FormErrors } from '../utils/CreateHandleChange';
import { post, get, API_BASE_URL } from '../utils/api';
import toast from 'react-hot-toast';

// Types for API responses
interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

interface DropdownOption {
  label: string;
  value: string;
}

// Validation Schema
const contributorSchema = z.object({
  fullName: z.string().min(1, { message: "Full name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email address" }),
  affiliation: z.string().min(1, { message: "Affiliation is required" }),
  orcidId: z.string().optional(),
  role: z.string().min(1, { message: "Role is required" }),
});

const reviewerSchema = z.object({
  fullName: z.string().min(1, { message: "Full name is required" }),
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email address" }),
  affiliation: z.string().optional(),
  country: z.string().min(1, { message: "Country is required" }),
  isLocal: z.boolean(),
});

const submissionSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  category: z.string().min(1, { message: "Category is required" }),
  excerpt: z.string().min(1, { message: "Excerpt is required" }),
  abstract: z.string().min(1, { message: "Abstract is required" }),
  featuredImage: z.any().refine(val => val !== null, { message: "Featured image is required" }),
  contentFiles: z.array(z.any()).min(1, { message: "At least one content file is required" }),
  contributors: z.array(contributorSchema).min(1, { message: "At least one contributor is required" }),
  reviewers: z.array(reviewerSchema)
    .length(2, { message: "Exactly two reviewers are required" })
    .refine(list => list.filter(r => r.isLocal).length === 1 && list.filter(r => !r.isLocal).length === 1, {
      message: "Provide one local reviewer and one foreign reviewer",
    }),
});

type ContributorFormData = z.infer<typeof contributorSchema>;
type ReviewerFormData = z.infer<typeof reviewerSchema>;

const CreateSubmission: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    excerpt: '',
    abstract: '',
    status: 'draft',
  });

  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string>('');
  const [featuredImagePreview, setFeaturedImagePreview] = useState<string>('');
  const [contentFiles, setContentFiles] = useState<File[]>([]);
  const [contentFileUrls, setContentFileUrls] = useState<string[]>([]);
  const [contributors, setContributors] = useState<ContributorFormData[]>([]);
  const [reviewers, setReviewers] = useState<ReviewerFormData[]>([{
    fullName: '', email: '', affiliation: '', country: '', isLocal: true
  },{
    fullName: '', email: '', affiliation: '', country: '', isLocal: false
  }]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showModal, setShowModal] = useState(false);
  const [newContributor, setNewContributor] = useState<ContributorFormData>({
    fullName: '',
    email: '',
    affiliation: '',
    orcidId: '',
    role: '',
  });
  const [contributorErrors, setContributorErrors] = useState<FormErrors>({});
  const [reviewerErrors, setReviewerErrors] = useState<FormErrors[]>([{},{ }]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [reviewerComments, setReviewerComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New state for categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryOptions, setCategoryOptions] = useState<DropdownOption[]>([
    { label: 'Loading categories...', value: '' }
  ]);

  const roleOptions = [
    { label: 'Select a role', value: '' },
    { label: 'Lead Author', value: 'Lead Author' },
    { label: 'Author', value: 'Author' },
    { label: 'Co-Author', value: 'Co-Author' },
    { label: 'Reviewer', value: 'Reviewer' },
    { label: 'Editor', value: 'Editor' },
    { label: 'Contributor', value: 'Contributor' },
  ];

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await get<Category[]>('/categories');
        setCategories(response);
        
        // Transform categories to dropdown options
        const options: DropdownOption[] = [
          { label: 'Select a category', value: '' },
          ...response.map(category => ({
            label: category.name,
            value: category.id
          }))
        ];
        
        setCategoryOptions(options);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        toast.error('Failed to load categories');
        // Fallback options in case of error
        setCategoryOptions([
          { label: 'Select a category', value: '' },
          { label: 'Unable to load categories', value: '' }
        ]);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleInputChange = createHandleChange(setFormData, errors, setErrors);
  const handleContributorChange = createHandleChange(setNewContributor, contributorErrors, setContributorErrors);

  const handleAbstractChange = (value: string) => {
    setFormData(prev => ({ ...prev, abstract: value }));
    if (errors.abstract) {
      setErrors(prev => ({ ...prev, abstract: '' }));
    }
  };

  const handleFeaturedImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch(`${API_BASE_URL}/files/upload`, {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const result = await response.json();
        setFeaturedImageUrl(result.url);
      }
    } catch (error) {
      console.error('Featured image upload failed:', error);
    }
  };

  const handleFeaturedImageChange = (file: File | null) => {
    setFeaturedImage(file);
    if (file) {
      handleFeaturedImageUpload(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onload = () => {
        setFeaturedImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFeaturedImagePreview('');
      setFeaturedImageUrl('');
    }
    if (errors.featuredImage) {
      setErrors(prev => ({ ...prev, featuredImage: '' }));
    }
  };

  const handleContentFilesChange = (files: File[]) => {
    setContentFiles(files);
    if (errors.contentFiles) {
      setErrors(prev => ({ ...prev, contentFiles: '' }));
    }
  };

  const handleContentFilesUploadComplete = (urls: string[]) => {
    setContentFileUrls(urls);
  };

  const validateStep = async () => {
    const stepErrors: FormErrors = {};
    
    if (currentStep === 1) {
      if (!formData.title.trim()) {
        stepErrors.title = 'Title is required';
      }
    }
    
    if (currentStep === 2) {
      if (!formData.category) stepErrors.category = 'Category is required';
      if (!formData.excerpt.trim()) stepErrors.excerpt = 'Excerpt is required';
      if (!featuredImage) stepErrors.featuredImage = 'Featured image is required';
      if (!formData.abstract.trim()) stepErrors.abstract = 'Abstract is required';
    }
    
    if (currentStep === 3) {
      if (contentFiles.length === 0) {
        stepErrors.contentFiles = 'At least one content file is required';
      } else {
        const hasUnuploadedFiles = contentFiles.some((_, index) => !contentFileUrls[index]);
        if (hasUnuploadedFiles) {
          stepErrors.contentFiles = 'Please upload all selected content files';
        }
      }
    }
    
    if (currentStep === 4) {
      if (contributors.length === 0) {
        stepErrors.contributors = 'At least one contributor is required';
      }
      // Validate reviewers: exactly 2, one local and one foreign and required fields
      const validBasics = reviewers.every(r => r.fullName && r.email && r.country);
      const locals = reviewers.filter(r => r.isLocal).length;
      const foreigns = reviewers.filter(r => !r.isLocal).length;
      if (!validBasics || reviewers.length !== 2 || locals !== 1 || foreigns !== 1) {
        stepErrors.reviewers = 'Provide exactly two reviewers: one local and one foreign with name, email and country';
      }
    }
    
    return stepErrors;
  };

  const handleSaveContinue = async () => {
    const stepErrors = await validateStep();
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setCurrentStep(s => s + 1);
  };

  const addContributor = async () => {
    const validation = await validateWithSchema(contributorSchema, newContributor);
    
    if (!validation.success) {
      setContributorErrors(validation.errors);
      return;
    }

    setContributors(prev => [...prev, validation.data]);
    setNewContributor({
      fullName: '',
      email: '',
      affiliation: '',
      orcidId: '',
      role: '',
    });
    setContributorErrors({});
    setShowModal(false);
  };

  const removeContributor = (index: number) => {
    setContributors(prev => prev.filter((_, i) => i !== index));
  };

  const createSlug = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConfirmed) {
      setErrors({ confirm: 'Please confirm to submit' });
      return;
    }

    setIsSubmitting(true);

    try {
      const submissionData = {
        title: formData.title,
        slug: createSlug(formData.title),
        excerpt: formData.excerpt,
        abstract: formData.abstract,
        categoryId: formData.category,
        isArchive: false,
        contributors: contributors.map(contributor => ({
          fullName: contributor.fullName,
          email: contributor.email,
          affiliation: contributor.affiliation,
          orcidId: contributor.orcidId || undefined,
          profileUrl: contributor.orcidId ? `https://orcid.org/${contributor.orcidId}` : undefined,
          role: contributor.role,
        })),
        reviewers: reviewers.map(r => ({
          fullName: r.fullName,
          email: r.email,
          affiliation: r.affiliation || undefined,
          country: r.country,
          isLocal: r.isLocal,
        })),
        files: contentFileUrls,
        imageUrl: featuredImageUrl,
        // reviewerComments,
      };

      const result = await post('/posts', { data: submissionData });

      toast.success('Submission created successfully!');
      console.log('Submission created:', result);
      
      if (result) {
        navigate('/');
      }
    } catch (error: any) {
      console.error('Submission failed:', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Article Title';
      case 2: return 'Article Details';
      case 3: return 'Content Files';
      case 4: return 'Contributors';
      case 5: return 'Review & Submit';
      default: return 'Create Article';
    }
  };

  // Helper function to get category name by ID for display
  const getCategoryNameById = (categoryId: string): string => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId;
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Link to="/" className="mr-4 text-blue-600 hover:text-blue-800">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">Create New Article</h1>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4, 5].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step <= currentStep
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {step}
              </div>
              {step < 5 && (
                <div
                  className={`h-1 w-12 mx-2 ${
                    step < currentStep ? 'bg-[#1E3A8A]' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 text-center">
          <h2 className="text-lg font-semibold text-gray-700">{getStepTitle()}</h2>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <form onSubmit={handleFinalSubmit}>
          {/* Step 1: Title */}
          {currentStep === 1 && (
            <Input
              label="Article Title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter a descriptive title"
              error={errors.title}
              inputSize="lg"
              minWidth="100%"
            />
          )}

          {/* Step 2: Article Details */}
          {currentStep === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="lg:col-span-2">
                <Dropdown
                  label="Category"
                  name="category"
                  options={categoryOptions}
                  value={formData.category}
                  onChange={handleInputChange}
                  error={errors.category}
                  minWidth="100%"
                  disabled={categoriesLoading}
                />
                {categoriesLoading && (
                  <p className="text-sm text-gray-500 mt-1">Loading categories...</p>
                )}
              </div>
              <div className="lg:col-span-2">
                <Input
                  label="Excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  placeholder="Write a short summary of your article"
                  error={errors.excerpt}
                  minWidth="100%"
                />
              </div>
              <div className="lg:col-span-2">
                <ImageUpload
                  onImageChange={handleFeaturedImageChange}
                  initialImage={featuredImagePreview}
                  error={errors.featuredImage}
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block mb-2 text-md text-gray-800 font-medium">Abstract</label>
                <TextEditor
                  value={formData.abstract}
                  onChange={handleAbstractChange}
                  placeholder="Write your article abstract here..."
                />
                {errors.abstract && <p className="text-red-500 text-xs mt-1">{errors.abstract}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Content Files */}
          {currentStep === 3 && (
            <div>
              <MultiFileUpload
                label="Content Files (Required)"
                onFilesChange={handleContentFilesChange}
                onUploadComplete={handleContentFilesUploadComplete}
                initialFiles={contentFiles}
                initialUrls={contentFileUrls}
                acceptImages={false}
                error={errors.contentFiles}
              />
              <p className="text-sm text-gray-600 mt-2">
                Upload supporting documents like presentations, spreadsheets, or PDFs that complement your article content. At least one file is required.
              </p>
            </div>
          )}

          {/* Step 4: Contributors & Reviewers */}
          {currentStep === 4 && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-700">Contributors</h2>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="flex items-center bg-[#1E3A8A] text-white px-3 py-1.5 rounded-lg hover:opacity-90"
                >
                  <Plus size={16} className="mr-1" />
                  Add Contributor
                </button>
              </div>
              {errors.contributors && <p className="text-red-500 text-xs mb-2">{errors.contributors}</p>}
              <div className="space-y-2">
                {contributors.map((contributor, idx) => (
                  <div key={idx} className="p-3 bg-gray-100 rounded-lg flex justify-between items-center">
                    <div>
                      <div className="font-medium">{contributor.fullName}</div>
                      <div className="text-sm text-gray-600">
                        {contributor.email} • {contributor.affiliation} • {contributor.role}
                      </div>
                      {contributor.orcidId && (
                        <div className="text-xs text-blue-600">ORCID: {contributor.orcidId}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeContributor(idx)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Reviewers Section */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-lg font-semibold text-gray-700">Reviewers <span className="text-red-600">(Required)</span></h2>
                  <span className="text-xs text-gray-500">Exactly 2 reviewers: one Local and one Foreign</span>
                </div>
                {errors.reviewers && <p className="text-red-500 text-xs mb-3">{errors.reviewers}</p>}
                <div className="space-y-4">
                  {reviewers.map((rev, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-800">{idx === 0 ? 'Local Reviewer' : 'Foreign Reviewer'}</h4>
                        <span className={`px-2 py-0.5 text-xs rounded ${idx===0?'bg-green-100 text-green-800':'bg-indigo-100 text-indigo-800'}`}>{idx===0?'Local':'Foreign'}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input label="Full Name" name={`rev_name_${idx}`} value={rev.fullName} onChange={(e:any)=>{
                          const v = e.target.value; setReviewers(prev=> prev.map((r,i)=> i===idx?{...r,fullName:v}:r));
                        }} />
                        <Input label="Email" name={`rev_email_${idx}`} type="email" value={rev.email} onChange={(e:any)=>{
                          const v = e.target.value; setReviewers(prev=> prev.map((r,i)=> i===idx?{...r,email:v}:r));
                        }} />
                        <Input label="Affiliation (optional)" name={`rev_aff_${idx}`} value={rev.affiliation||''} onChange={(e:any)=>{
                          const v = e.target.value; setReviewers(prev=> prev.map((r,i)=> i===idx?{...r,affiliation:v}:r));
                        }} />
                        <Input label="Country" name={`rev_country_${idx}`} value={rev.country} onChange={(e:any)=>{
                          const v = e.target.value; setReviewers(prev=> prev.map((r,i)=> i===idx?{...r,country:v}:r));
                        }} />
                      </div>
                    </div>
                  ))}
                  <p className="text-xs text-gray-500">Ensure the first reviewer is Local and the second is Foreign, with valid name, email, and country.</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {currentStep === 5 && (
            <div className="space-y-6">
              {/* Review Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Submission Summary</h3>
                <div className="space-y-2 text-sm">
                  <p><strong>Title:</strong> {formData.title}</p>
                  <p><strong>Category:</strong> {getCategoryNameById(formData.category)}</p>
                  <p><strong>Excerpt:</strong> {formData.excerpt}</p>
                  <p><strong>Featured Image:</strong> {featuredImage ? '✓ Uploaded' : '✗ Not uploaded'}</p>
                  <p><strong>Content Files:</strong> {contentFiles.length} files</p>
                  <p><strong>Contributors:</strong> {contributors.length} added</p>
                </div>
              </div>

              <div>
                <label className="inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={isConfirmed}
                    onChange={e => setIsConfirmed(e.target.checked)}
                    className="form-checkbox h-5 w-5 text-blue-600"
                  />
                  <span className="ml-2 text-gray-700">I confirm that the information provided above is accurate.</span>
                </label>
                {errors.confirm && <p className="text-red-500 text-xs mt-1">{errors.confirm}</p>}
              </div>

              <div>
                <label className="block mb-2 text-md text-gray-800 font-medium">Comments for Reviewer (optional)</label>
                <TextEditor
                  value={reviewerComments}
                  onChange={setReviewerComments}
                  placeholder="Add any notes or context for the reviewer..."
                />
              </div>
            </div>
          )}

          {/* Step Controls */}
          <div className="mt-8 flex justify-between">
            {currentStep > 1 && (
              <button 
                type="button" 
                onClick={() => setCurrentStep(s => s - 1)} 
                className="text-blue-600 hover:underline"
                disabled={isSubmitting}
              >
                Previous
              </button>
            )}
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleSaveContinue}
                className="px-6 py-2 bg-[#1E3A8A] text-white rounded-lg hover:opacity-90"
                disabled={isSubmitting}
              >
                Save and Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={!isConfirmed || isSubmitting}
                className={`px-6 py-2 rounded-lg ${
                  isConfirmed && !isSubmitting
                    ? 'bg-[#1E3A8A] text-white hover:opacity-90'
                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit for Review'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Contributor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Add Contributor</h3>
            <div className="space-y-4">
              <Input
                label="Full Name"
                name="fullName"
                value={newContributor.fullName}
                onChange={handleContributorChange}
                error={contributorErrors.fullName}
                placeholder="Enter full name"
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={newContributor.email}
                onChange={handleContributorChange}
                error={contributorErrors.email}
                placeholder="Enter email address"
              />
              <Input
                label="Affiliation"
                name="affiliation"
                value={newContributor.affiliation}
                onChange={handleContributorChange}
                error={contributorErrors.affiliation}
                placeholder="University or Organization"
              />
              <Input
                label="ORCID ID (Optional)"
                name="orcidId"
                value={newContributor.orcidId}
                onChange={handleContributorChange}
                error={contributorErrors.orcidId}
                placeholder="0000-0000-0000-0000"
              />
              <Dropdown
                label="Role"
                name="role"
                options={roleOptions}
                value={newContributor.role}
                onChange={handleContributorChange}
                error={contributorErrors.role}
              />
            </div>
            <div className="flex justify-end mt-6 gap-3">
              <button 
                onClick={() => {
                  setShowModal(false);
                  setContributorErrors({});
                }} 
                className="px-4 py-2 text-gray-700 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={addContributor} 
                className="px-4 py-2 bg-[#1E3A8A] text-white rounded-lg hover:opacity-90"
              >
                Add Contributor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateSubmission;