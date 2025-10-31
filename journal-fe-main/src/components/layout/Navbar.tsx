import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { get } from "../../utils/api"

interface NavigationItem {
  id: string
  label: string
  url: string
  order: number
  isActive: boolean
}

const Navbar = () => {
  const [navItems, setNavItems] = useState<NavigationItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNav = async () => {
      try {
        const items = await get<NavigationItem[]>('/navigation', { withAuth: false })
        setNavItems(items)
      } catch (error) {
        console.error('Failed to load navigation:', error)
        // Fallback to default nav
        setNavItems([
          { id: '1', label: 'Home', url: '/home', order: 1, isActive: true },
          { id: '2', label: 'All Articles', url: '/blog', order: 2, isActive: true },
          { id: '3', label: 'About', url: '/about', order: 3, isActive: true },
        ])
      } finally {
        setLoading(false)
      }
    }
    fetchNav()
  }, [])

  const visibleNavItems = navItems.filter(item => item.isActive && item.url !== '/contact')

  return (
    <nav className="bg-white shadow-sm">
    <div className="container mx-auto px-4 py-4 flex justify-between items-center">
      <div className="flex items-center">
        <Link to="/home">
          <h1 className="text-2xl font-bold text-[#1E3A8A]">DevBlog</h1>
        </Link>
      </div>
      <div className="hidden md:flex items-center space-x-6">
        {!loading && visibleNavItems.map((item) => (
          <Link
            key={item.id}
            to={item.url}
            className="text-gray-800 hover:text-[#1E3A8A] font-medium transition"
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Link
          to="/contact"
          className="hidden md:inline-flex px-4 py-2 rounded-full border border-[#1E3A8A] text-[#1E3A8A] font-medium hover:bg-[#1E3A8A] hover:text-white transition"
        >
          Contact
        </Link>
        <Link to="/contact" className="md:hidden text-[#1E3A8A] font-medium">
          Contact
        </Link>
        <Link to="/login">
          <button className="bg-[#1E3A8A] text-white px-4 py-2 rounded-full hover:opacity-90 transition">
            Login
          </button>
        </Link>
      </div>
    </div>
  </nav>
  )
}

export default Navbar