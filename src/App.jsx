import { Route, Routes } from 'react-router-dom';
import './App.css';
import ChatWidget from './components/ChatWidget';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';

import Recommend from './pages/Recommend';

import AdminAnalytics from './pages/AdminAnalytics';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import Reviews from './pages/Reviews';
import Watchlist from './pages/Watchlist';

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
          <Route path="/profile" element={<Profile />} />
          <Route path="/recommend" element={<Recommend />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
