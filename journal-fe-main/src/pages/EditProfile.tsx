// src/pages/EditProfile.tsx
import React, { useState } from 'react';
import { ArrowLeft} from 'lucide-react';
import { Link } from 'react-router-dom';

import Input from '../components/shared/Input';
import TextEditor from '../components/shared/TextEditor';

const EditProfile: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    username: 'alexj',
    role: 'writer',
    bio: 'Tech writer with focus on frontend development and UX design. 5+ years of experience in the industry.',
    location: 'San Francisco, CA',
    website: 'https://alexjohnson.dev',
    twitterHandle: '@alexjdev',
    githubHandle: 'alexjdev',
  });
  
  // const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // const roleOptions = [
  //   { label: 'Writer', value: 'writer' },
  //   { label: 'Editor', value: 'editor' },
  //   { label: 'Contributor', value: 'contributor' },
  //   { label: 'Admin', value: 'admin' },
  // ];
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  
  const handleBioChange = (value: string) => {
    setFormData(prev => ({ ...prev, bio: value }));
    
    // Clear error when user types in editor
    if (errors['bio']) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors['bio'];
        return newErrors;
      });
    }
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    
    if (!formData.bio.trim()) {
      newErrors.bio = 'Bio is required';
    }
    
    return newErrors;
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Here you would submit the form data to your API
    // console.log({
    //   ...formData,
    //   profilePicture,
    // });
    
    // Show success message
    alert('Profile updated successfully!');
  };
  
  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link to="/dashboard" className="mr-4 text-blue-600 hover:text-blue-800">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Edit Profile</h1>
        </div>
        {/* <button
          type="button"
          onClick={handleSubmit}
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Save size={18} className="mr-2" />
          Save Changes
        </button> */}
      </div>
      
      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Picture Section */}
            {/* <div className="lg:col-span-1">
              <div className="mb-6">
                <label className="block mb-2 text-md text-gray-800 font-medium">
                  Profile Picture
                </label>
                <div className="flex flex-col items-center">
                  <div className="w-32 h-32 mb-4 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {!profilePicture && (
                      <UserCircle size={64} className="text-gray-400" />
                    )}
                    {profilePicture && (
                      <img 
                        src={URL.createObjectURL(profilePicture)} 
                        alt="Profile Preview" 
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <ImageUpload
                    onImageChange={setProfilePicture}
                    error={errors.profilePicture}
                    label="Upload new picture"
                  />
                </div>
              </div>

              <div className="mb-6">
                <Dropdown
                  label="Role"
                  name="role"
                  options={roleOptions}
                  value={formData.role}
                  onChange={handleInputChange}
                  minWidth="100%"
                />
              </div>
            </div> */}

            {/* Personal Information Section */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Input
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Your full name"
                    error={errors.fullName}
                    minWidth="100%"
                  />
                </div>
                
                <div>
                  <Input
                    label="Username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Your username"
                    error={errors.username}
                    minWidth="100%"
                  />
                </div>
                
                <div>
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Your email address"
                    error={errors.email}
                    minWidth="100%"
                  />
                </div>
                
                <div>
                  <Input
                    label="Location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="City, Country"
                    minWidth="100%"
                  />
                </div>
                
                <div>
                  <Input
                    label="Website"
                    name="website"
                    type="url"
                    value={formData.website}
                    onChange={handleInputChange}
                    placeholder="https://yourwebsite.com"
                    minWidth="100%"
                  />
                </div>
                
                <div>
                  <Input
                    label="Twitter"
                    name="twitterHandle"
                    value={formData.twitterHandle}
                    onChange={handleInputChange}
                    placeholder="@username"
                    minWidth="100%"
                  />
                </div>
                
                {/* <div>
                  <Input
                    label="GitHub"
                    name="githubHandle"
                    value={formData.githubHandle}
                    onChange={handleInputChange}
                    placeholder="Your GitHub username"
                    minWidth="100%"
                  />
                </div> */}
              </div>
            </div>
            
            {/* Bio Section - Full Width */}
            <div className="lg:col-span-3">
              <label className="block mb-2 text-md text-gray-800 font-medium">
                Bio
              </label>
              <div className={errors.bio ? 'border border-red-500 rounded-lg' : ''}>
                <TextEditor
                  value={formData.bio}
                  onChange={handleBioChange}
                  placeholder="Write a brief description about yourself..."
                />
              </div>
              {errors.bio && (
                <p className="text-red-500 text-xs mt-1">{errors.bio}</p>
              )}
            </div>
          </div>
          
          <div className="mt-8 flex justify-end space-x-4">
            <Link to="/dashboard">
              <button
                type="button"
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </Link>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;