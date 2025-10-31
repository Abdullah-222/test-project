// src/routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';
import DashboardLayout from '../layout/DashboardLayout';
import EditorDemo from '../pages/Login copy';
import LoginPage from '../pages/Login';
import SignupPage from '../pages/Signup';
import BlogHomePage from '../pages/Home';
import BlogListingPage from '../pages/Blog';
import AboutPage from '../pages/About';
import CreateSubmission from '../pages/AddSubmission';
import Dashboard from '../pages/Dashboard';
import EditProfile from '../pages/EditProfile';
import BlogDetail from '../pages/BlogDetail';
import AdminDashboard from '../pages/AdminDashboard';
import AdminPostEdit from '../pages/AdminPostEdit';
import Categories from '../pages/CategoriesManage';
import CategoryBlogListingPage from '../pages/CategoryPosts';
import CategoriesPage from '../pages/Categories';
import ContactPage from '../pages/Contact';
import AdminNavigationManage from '../pages/AdminNavigationManage';
import AdminFooterManage from '../pages/AdminFooterManage';

const Vouchers = () => <div>Vouchers Page</div>;
const TransactionHistory = () => <div>Transaction History Page</div>;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      {
        path: '/',
        element: <Dashboard />,
      },
      {
        path: '/dashboard',
        element: <Dashboard />,
      },
      {
        path: '/add-submission',
        element: <CreateSubmission />,
      },
      {
        path: '/edit-profile',
        element: <EditProfile />,
      },
      {
        path: '/vouchers',
        element: <Vouchers />,
      },
      {
        path: '/transaction-history',
        element: <TransactionHistory />,
      },
    ],
  },
  {
    path: '/d',
    element: <EditorDemo />,
  },
  {
    path: '/login',
    element: <LoginPage/>,
  },
  {
    path: '/signup',
    element: <SignupPage/>,
  },
  {
    path: '/home',
    element: <BlogHomePage/>,
  },
  {
    path: '/blog',
    element: <BlogListingPage/>,
  },
  {
    path: '/blog/:id',
    element: <BlogDetail/>,
  },
  {
    path: '/categories',
    element: <CategoriesPage/>,
  },
  {
    path: '/about',
    element: <AboutPage/>,
  },
  {
    path: '/contact',
    element: <ContactPage/>,
  },
  {
    path: '/admin',
    element: <AdminDashboard/>,
  },
  {
    path: '/admin/posts/:id',
    element: <AdminPostEdit/>,
  },
  {
    path: '/admin/category',
    element: <Categories/>,
  },
  {
    path: '/admin/navigation',
    element: <AdminNavigationManage/>,
  },
  {
    path: '/admin/footer',
    element: <AdminFooterManage/>,
  },
  {
    path: '/category/:id',
    element: <CategoryBlogListingPage/>,
  },
]);

export default router;