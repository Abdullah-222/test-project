import React, { useState } from 'react';
import { Mail, Lock, User, Phone, MapPin, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createHandleChange } from '../utils/CreateHandleChange';
import { validateWithSchema } from '../utils/ValidateForm';
import { signupSchema } from '../schemas/SignupSchema';
import { authService } from '../services/authService';
import Input from '../components/shared/Input';


export default function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    phoneNumber: '',
    location: '',
    orc_id: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = createHandleChange(setFormData, errors, setErrors);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Validate form data
      const result = await validateWithSchema(signupSchema, formData);
      if (!result.success) {
        setErrors(result.errors);
        setIsLoading(false);
        return;
      }

      // Submit to API
      const response = await authService.signup(result.data);
      
      toast.success(response.message || 'Account created successfully!');
      
      // Redirect to dashboard or home page
      navigate('/dashboard');
      
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gray-50 py-12">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="text-center pt-8 px-8">
          <div className="inline-flex items-center justify-center bg-blue-100 rounded-full h-16 w-16 mb-4">
            <User size={32} className="text-blue-600" />
          </div>
          <h3 className="text-3xl font-semibold text-gray-900 mb-1">Create Account</h3>
          <p className="text-sm text-gray-600">Sign up to get started</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-8 pt-6 pb-4">
          {/* Full Name and Username */}
          <div className="flex flex-col md:flex-row md:space-x-4">
            <Input
              id="fullName"
              name="fullName"
              type="text"
              inputSize="md"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              label="Full Name"
              icon={<User size={20} className="text-gray-400" />}
              error={errors.fullName}
            />
            
            <Input
              id="username"
              name="username"
              type="text"
              inputSize="md"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              label="Username"
              icon={<User size={20} className="text-gray-400" />}
              error={errors.username}
            />
          </div>

          {/* Email and Password */}
          <div className="flex flex-col md:flex-row md:space-x-4">
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputSize="md"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              label="Email Address"
              icon={<Mail size={20} className="text-gray-400" />}
              error={errors.email}
            />
            
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              inputSize="md"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              label="Password"
              icon={<Lock size={20} className="text-gray-400" />}
              error={errors.password}
            />
          </div>

          {/* Phone Number and Location */}
          <div className="flex flex-col md:flex-row md:space-x-4">
            <Input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              inputSize="md"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Enter phone number"
              label="Phone Number"
              icon={<Phone size={20} className="text-gray-400" />}
              error={errors.phoneNumber}
            />
            
            <Input
              id="location"
              name="location"
              type="text"
              inputSize="md"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter your location"
              label="Location"
              icon={<MapPin size={20} className="text-gray-400" />}
              error={errors.location}
            />
          </div>

          {/* Role and ORCID */}
          <div className="flex flex-col md:flex-row md:space-x-4">
            
            <Input
              id="orc_id"
              name="orc_id"
              type="text"
              inputSize="md"
              value={formData.orc_id}
              onChange={handleChange}
              placeholder="0000-0000-0000-0000 (optional)"
              label="ORCID ID (Optional)"
              icon={<Hash size={20} className="text-gray-400" />}
              error={errors.orc_id}
            />
          </div>

          <div className="flex items-center mb-5">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              required
            />
            <label htmlFor="terms" className="ml-2 text-sm text-gray-700">
              I agree to the{' '}
              <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                Privacy Policy
              </a>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-75 transition"
          >
            {isLoading ? (
              <svg
                className="h-5 w-5 animate-spin text-white mr-2"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : null}
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-8 py-4 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <a
              href="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}