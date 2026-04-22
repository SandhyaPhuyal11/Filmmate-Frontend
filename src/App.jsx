import { Route, Routes } from 'react-router-dom';
import './App.css';
import ChatWidget from './components/ChatWidget';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';

import Recommend from './pages/Recommend';

import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import PersonalizedFeed from './pages/PersonalizedFeed';
import Reviews from './pages/Reviews';
import TasteOnboarding from './pages/TasteOnboarding';
import Watchlist from './pages/Watchlist';
import Browse from './pages/Browse';
import Leaderboard from './pages/Leaderboard';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Navbar />
        <ChatWidget />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/taste" element={<TasteOnboarding />} />
          <Route path="/feed" element={<PersonalizedFeed />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/recommend" element={<Recommend />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Routes>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
