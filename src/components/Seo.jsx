import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { findRoute, routes, SITE_URL } from '../data/seo'

const setAttr = (selector, attr, value) => document.querySelector(selector)?.setAttribute(attr, value)

// Útvonalváltáskor frissíti az index.html-ben (és a prerenderelt oldalakban) lévő head tageket.
export default function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const r = findRoute(pathname) || routes[0]
    const url = `${SITE_URL}${r.path}`
    document.title = r.title
    setAttr('meta[name="description"]', 'content', r.description)
    setAttr('meta[property="og:title"]', 'content', r.title)
    setAttr('meta[property="og:description"]', 'content', r.description)
    setAttr('meta[property="og:url"]', 'content', url)
    setAttr('meta[name="twitter:title"]', 'content', r.title)
    setAttr('meta[name="twitter:description"]', 'content', r.description)
    setAttr('link[rel="canonical"]', 'href', url)
  }, [pathname])

  return null
}
