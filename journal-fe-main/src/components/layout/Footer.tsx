import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { get } from "../../utils/api"

interface FooterContent {
  id: string
  section: string
  title?: string
  content?: string
  links?: Array<{ label: string; url: string }>
  socialLinks?: Array<{ platform: string; url: string; icon?: string }>
  order: number
}

const Footer = () => {
  const [footerSections, setFooterSections] = useState<FooterContent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFooter = async () => {
      try {
        const sections = await get<FooterContent[]>('/footer', { withAuth: false })
        setFooterSections(sections)
      } catch (error) {
        console.error('Failed to load footer:', error)
        // Fallback footer
        setFooterSections([
          {
            id: '1',
            section: 'about',
            title: 'DevBlog',
            content: 'A community of developers sharing knowledge and exploring the latest in web development.',
            order: 1,
          },
          {
            id: '2',
            section: 'links',
            title: 'Quick Links',
            links: [
              { label: 'Home', url: '/home' },
              { label: 'All Articles', url: '/blog' },
              { label: 'About', url: '/about' },
              { label: 'Contact', url: '/contact' },
            ],
            order: 2,
          },
        ])
      } finally {
        setLoading(false)
      }
    }
    fetchFooter()
  }, [])

  if (loading) return null

  const renderSection = (section: FooterContent) => {
    if (section.section === 'about' || section.section === 'content') {
      return (
        <div key={section.id}>
          {section.title && <h3 className="text-xl font-bold mb-4">{section.title}</h3>}
          {section.content && <p className="text-gray-400">{section.content}</p>}
        </div>
      )
    }
    
    if (section.section === 'links' || section.section === 'quicklinks') {
      return (
        <div key={section.id}>
          {section.title && <h4 className="font-bold mb-4">{section.title}</h4>}
          {section.links && (
            <ul className="space-y-2">
              {section.links.map((link, idx) => (
                <li key={idx}>
                  <Link to={link.url} className="text-gray-400 hover:text-white transition">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )
    }

    if (section.section === 'social' || section.section === 'connect') {
      return (
        <div key={section.id}>
          {section.title && <h4 className="font-bold mb-4">{section.title}</h4>}
          {section.socialLinks && (
            <div className="flex space-x-4 mb-4">
              {section.socialLinks.map((social, idx) => (
                <a
                  key={idx}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition"
                >
                  <span className="sr-only">{social.platform}</span>
                  {social.icon ? (
                    <div dangerouslySetInnerHTML={{ __html: social.icon }} />
                  ) : (
                    <span>{social.platform}</span>
                  )}
                </a>
              ))}
            </div>
          )}
          {section.content && <p className="text-gray-400">{section.content}</p>}
        </div>
      )
    }

    return null
  }

  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {footerSections.map(renderSection)}
        </div>
      </div>
    </footer>
  )
}

export default Footer