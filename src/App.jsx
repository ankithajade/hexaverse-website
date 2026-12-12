import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import SiteNav from './components/SiteNav';
import SiteFooter from './components/SiteFooter';
import AnnouncementBar from './components/AnnouncementBar';
import CommandPalette from './components/CommandPalette';
import ErrorBoundary from './components/ErrorBoundary';
import RouteLoader from './components/RouteLoader';
import Home from './pages/Home';
import { legacyEventRedirect } from './lib/content';
import { useReducedMotion } from './hooks/useMediaQuery';

const About = lazy(() => import('./pages/About'));
const Events = lazy(() => import('./pages/Events'));
const EventDetail = lazy(() => import('./pages/EventDetail'));
const EventPart = lazy(() => import('./pages/EventPart'));
const Team = lazy(() => import('./pages/Team'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Album = lazy(() => import('./pages/Album'));
const Learn = lazy(() => import('./pages/Learn'));
const Blog = lazy(() => import('./pages/Blog'));
const Post = lazy(() => import('./pages/Post'));
const HallOfFame = lazy(() => import('./pages/HallOfFame'));
const Faq = lazy(() => import('./pages/Faq'));
const Contact = lazy(() => import('./pages/Contact'));
const Feedback = lazy(() => import('./pages/Feedback'));
const Doc = lazy(() => import('./pages/Doc'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Carried over from the HexaVerse event site; kept working, styled as before.
const PaymentStatus = lazy(() => import('./legacy/PaymentStatusRoute'));
const AdminConsole = lazy(() => import('./legacy/AdminRoutes'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Wait for lazy content to render, then scroll to the anchor.
      let tries = 0;
      const id = setInterval(() => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el || ++tries > 20) {
          clearInterval(id);
          el?.scrollIntoView({ block: 'start' });
        }
      }, 50);
      return () => clearInterval(id);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

function Layout() {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearchOpen((o) => !o); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <AnnouncementBar />
      <SiteNav onOpenSearch={openSearch} />
      <main id="main" className="site-main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<RouteLoader />}>
            <motion.div
              key={pathname}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </motion.div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter />
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

/* Old HexaVerse URLs → their new homes. */
function LegacyDepartment() {
  const { deptId } = useParams();
  return <Navigate to={legacyEventRedirect(deptId) || '/events/hexaverse-cloudfest-26'} replace />;
}
function LegacyRegister() {
  const { eventId } = useParams();
  return <Navigate to={legacyEventRedirect(eventId) || '/events/hexaverse-cloudfest-26'} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route path="/ops/console/*" element={<Suspense fallback={<RouteLoader />}><AdminConsole /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="events" element={<Events />} />
            <Route path="events/:slug" element={<EventDetail />} />
            <Route path="events/:slug/:part" element={<EventPart />} />
            <Route path="team" element={<Team />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="gallery/:album" element={<Album />} />
            <Route path="learn" element={<Learn />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:slug" element={<Post />} />
            <Route path="hall-of-fame" element={<HallOfFame />} />
            <Route path="faq" element={<Faq />} />
            <Route path="contact" element={<Contact />} />
            <Route path="feedback" element={<Feedback />} />
            <Route path="code-of-conduct" element={<Doc slug="code-of-conduct" />} />
            <Route path="privacy" element={<Doc slug="privacy" />} />
            <Route path="departments/:deptId" element={<LegacyDepartment />} />
            <Route path="register/:eventId" element={<LegacyRegister />} />
            <Route path="payment-status" element={<PaymentStatus />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
