import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import GermyDetail from './pages/GermyDetail'
import APEifyDetail from './pages/APEifyDetail'
import TenBeerPlanDetail from './pages/TenBeerPlanDetail'
import ScrollToTop from './components/ScrollToTop'
import { ThemeProvider } from './context/ThemeContext'
import YouTubeDetail from './pages/YouTubeDetail'
import HousePriceAlertsDetail from './pages/HousePriceAlertsDetail'
import EarnYourDrinksDetail from './pages/EarnYourDrinksDetail'
import HabitTrackerDetail from './pages/HabitTrackerDetail'
import TranscriptionVideoEditorDetail from './pages/TranscriptionVideoEditorDetail'
import Apps from './pages/Apps'
import Boards from './pages/Boards'
import KitStudioSplash from './pages/KitStudioSplash'
import { isKitStudioHost } from './kitStudioHost'

function App() {
  // /kitstudio previews the splash on any host, without the portfolio chrome.
  if (isKitStudioHost(window.location.hostname) || window.location.pathname === '/kitstudio') {
    return (
      <ThemeProvider>
        <Router>
          <ScrollToTop />
          <KitStudioSplash />
        </Router>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <div className="app-container">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects/germy" element={<GermyDetail />} />
              <Route path="/projects/apeify" element={<APEifyDetail />} />
              <Route path="/projects/tenbeerplan" element={<TenBeerPlanDetail />} />
              <Route path="/projects/house-price-alerts" element={<HousePriceAlertsDetail />} />
              <Route path="/projects/earn-your-drinks" element={<EarnYourDrinksDetail />} />
              <Route path="/projects/habit-tracker" element={<HabitTrackerDetail />} />
              <Route path="/projects/transcription-video-editor" element={<TranscriptionVideoEditorDetail />} />
              <Route path="/youtube" element={<YouTubeDetail />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/boards/:boardId?/:itemId?" element={<Boards />} />
            </Routes>
          </main>

          <footer className="container" style={{
            padding: '64px 0',
            borderTop: '1px solid var(--glass-border)',
            marginTop: '120px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
          }}>
            <p>© {new Date().getFullYear()} James Balenthiran.</p>
          </footer>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
