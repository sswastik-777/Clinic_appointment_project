import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  BarChart3, 
  UserPlus, 
  Clock, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  Sun, 
  Moon, 
  Bell, 
  User as UserIcon, 
  Settings, 
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

import Toast from '../components/Toast';

export default function DashboardLayout({ children, title, role }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Theme state
  const [isDark, setIsDark] = useState(false);
  
  // Profile data state
  const username = localStorage.getItem('username') || 'User';
  const [profileData, setProfileData] = useState({
    full_name: username.charAt(0).toUpperCase() + username.slice(1),
    avatar: ''
  });

  const dropdownRef = useRef(null);

  // Initialize Theme and Profile Data
  useEffect(() => {
    // 1. Theme setup
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }

    // 2. Profile setup
    loadProfileData();

    // 2.5 Correct doctor_id if user is a doctor
    const correctDoctorId = async () => {
      const userRole = localStorage.getItem('role');
      if (userRole === 'Doctor') {
        try {
          const docsRes = await api.get('/doctors/');
          const doctorsList = docsRes.data || [];
          const userLower = username.toLowerCase();
          const matched = doctorsList.find(d => 
            d.name.toLowerCase().includes(userLower)
          );
          if (matched) {
            localStorage.setItem('doctor_id', matched.doctor_id);
          } else {
            if (userLower === 'jeeban') localStorage.setItem('doctor_id', '1');
            else if (userLower === 'satyajit') localStorage.setItem('doctor_id', '4');
          }
        } catch (err) {
          console.error("Layout mount doctor_id lookup failed:", err);
        }
      }
    };
    correctDoctorId();

    // 2.7 Resize setup for tablet auto-collapse
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // 3. Clock setup
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    // 4. Click outside dropdown handler
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    // 5. Custom event listener for profile updates
    const handleProfileUpdate = () => {
      loadProfileData();
    };
    window.addEventListener('profileUpdated', handleProfileUpdate);

    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, [username, role]);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  const loadProfileData = () => {
    const savedProfile = localStorage.getItem(`profile_${username}`);
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setProfileData({
          full_name: parsed.full_name,
          avatar: parsed.avatar || ''
        });
      } catch (e) {
        // use fallback username
      }
    }
  };

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    localStorage.removeItem('doctor_id');
    navigate('/');
  };

  const getMenuItems = () => {
    if (role === 'Admin') {
      return [
        { name: 'Dashboard', path: '/admin-dashboard', icon: LayoutDashboard },
        { name: 'Doctors', path: '/admin-dashboard/doctors', icon: Users },
        { name: 'Patients', path: '/admin-dashboard/patients', icon: Users },
        { name: 'Receptionists', path: '/admin-dashboard/receptionists', icon: Users },
        { name: 'Appointments', path: '/admin-dashboard/appointments', icon: Calendar },
        { name: 'Reports', path: '/admin-dashboard/reports', icon: BarChart3 },
        { name: 'Register User', path: '/admin-dashboard/register-user', icon: UserPlus },
      ];
    } else if (role === 'Doctor') {
      return [
        { name: 'Dashboard', path: '/doctor-dashboard', icon: LayoutDashboard },
        { name: 'My Schedule', path: '/doctor-dashboard/schedule', icon: Clock },
        { name: 'My Patients', path: '/doctor-dashboard/patients', icon: Users },
      ];
    } else if (role === 'Receptionist') {
      return [
        { name: 'Dashboard', path: '/receptionist-dashboard', icon: LayoutDashboard },
        { name: 'Doctors', path: '/receptionist-dashboard/doctors', icon: Users },
        { name: 'Patients', path: '/receptionist-dashboard/patients', icon: Users },
        { name: 'Register Patient', path: '/receptionist-dashboard/register-patient', icon: UserPlus },
        { name: 'Book Appointment', path: '/receptionist-dashboard/book-appointment', icon: Calendar },
        { name: 'Appointments', path: '/receptionist-dashboard/appointments', icon: Clock },
      ];
    }
    return [];
  };

  const menuItems = getMenuItems();

  const getGreeting = () => {
    const hours = currentTime.getHours();
    if (hours >= 5 && hours < 12) return { text: 'Good Morning', icon: '☀️' };
    if (hours >= 12 && hours < 17) return { text: 'Good Afternoon', icon: '🌤️' };
    if (hours >= 17 && hours < 21) return { text: 'Good Evening', icon: '🌇' };
    return { text: 'Good Night', icon: '🌙' };
  };

  const greeting = getGreeting();

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getProfilePath = () => {
    if (role === 'Admin') return '/admin-dashboard/profile';
    if (role === 'Doctor') return '/doctor-dashboard/profile';
    return '/receptionist-dashboard/profile';
  };

  return (
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh', 
      width: '100%', 
      position: 'relative', 
      overflow: 'hidden',
      color: 'var(--text-main)',
      backgroundColor: 'var(--surface-50)'
    }}>
      
      {/* Sidebar for Desktop */}
      <aside className={`desktop-sidebar ${isCollapsed ? 'collapsed' : ''}`} style={{
        width: isCollapsed ? '78px' : '260px',
        backgroundColor: 'var(--surface-100)',
        borderRight: '1px solid var(--glass-border)',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 100,
        position: 'relative',
        boxShadow: 'var(--glass-shadow)',
      }}>
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between', marginBottom: '32px', padding: '0 8px' }}>
          {!isCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                boxShadow: '0 4px 10px rgba(139, 92, 246, 0.25)'
              }}>
                🏥
              </div>
              <span style={{ fontWeight: '800', fontSize: '1.25rem', color: 'var(--surface-900)', letterSpacing: '-0.025em' }}>ClinicDesk</span>
            </div>
          )}
          {isCollapsed && <span style={{ fontSize: '1.6rem', cursor: 'pointer' }} onClick={() => setIsCollapsed(false)}>🏥</span>}
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '6px',
              borderRadius: '8px',
              transition: 'background 0.2s',
            }}
            className="hover-btn"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Menu Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link 
                key={item.name} 
                to={item.path} 
                style={{ 
                  color: isActive ? 'var(--primary-500)' : 'var(--text-muted)', 
                  textDecoration: 'none', 
                  padding: '12px 14px', 
                  borderRadius: '12px',
                  backgroundColor: isActive ? 'var(--primary-100)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontWeight: isActive ? '700' : '600',
                  transition: 'all 0.2s',
                  position: 'relative'
                }}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} style={{ color: isActive ? 'var(--primary-500)' : 'var(--text-muted)' }} />
                {!isCollapsed && <span>{item.name}</span>}
                {isActive && !isCollapsed && (
                  <div style={{
                    position: 'absolute',
                    left: '0',
                    top: '25%',
                    bottom: '25%',
                    width: '4px',
                    backgroundColor: 'var(--primary-500)',
                    borderRadius: '0 4px 4px 0'
                  }}/>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card inside Sidebar (Bottom) */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
          {!isCollapsed && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '10px', 
              borderRadius: '14px', 
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--glass-border)',
              marginBottom: '12px',
              cursor: 'pointer'
            }}
            onClick={() => navigate(getProfilePath())}
            >
              {profileData.avatar ? (
                <img 
                  src={profileData.avatar} 
                  alt="Profile" 
                  style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-500)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '0.875rem'
                }}>
                  {getInitials(profileData.full_name)}
                </div>
              )}
              <div style={{ overflow: 'hidden' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--surface-900)', margin: 0, textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profileData.full_name}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{role}</p>
              </div>
            </div>
          )}

          <button 
            onClick={handleLogout}
            className="btn btn-danger"
            style={{ 
              width: '100%', 
              padding: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '10px',
              borderRadius: '12px'
            }}
          >
            <LogOut size={16} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Slide-out Sidebar for Mobile/Tablets */}
      <div 
        className={`mobile-sidebar-overlay ${isMobileOpen ? 'open' : ''}`}
        onClick={() => setIsMobileOpen(false)}
      >
        <aside 
          className={`mobile-sidebar-aside ${isMobileOpen ? 'open' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <span style={{ fontWeight: '800', fontSize: '1.25rem', color: 'var(--surface-900)' }}>ClinicDesk</span>
            <button onClick={() => setIsMobileOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link 
                  key={item.name} 
                  to={item.path} 
                  onClick={() => setIsMobileOpen(false)}
                  style={{ 
                    color: isActive ? 'var(--primary-500)' : 'var(--text-muted)', 
                    textDecoration: 'none', 
                    padding: '12px 14px', 
                    borderRadius: '12px',
                    backgroundColor: isActive ? 'var(--primary-100)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontWeight: isActive ? '700' : '600'
                  }}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
            <button 
              onClick={handleLogout}
              className="btn btn-danger"
              style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', borderRadius: '12px' }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Container */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        
        {/* Sticky Glass Navbar */}
        <header className="dashboard-header">
          {/* Left: Mobile hamburger & Greeting */}
          <div className="header-row-1">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button 
                className="mobile-menu-btn"
                onClick={() => setIsMobileOpen(true)} 
                style={{
                  display: 'none',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                <Menu size={22} />
              </button>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="header-greeting-container">
                  <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>
                    {greeting.text},
                  </span>
                  <span style={{ color: 'var(--surface-900)', fontWeight: '700' }}>
                    {profileData.full_name}
                  </span>
                  <span>{greeting.icon} 👋</span>
                </div>
                <span className="desktop-role-badge" style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary-500)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>
                  {role}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Theme Toggle, Clock, Notifications & Profile Dropdown */}
          <div className="header-row-2">
            
            {/* Live Clock details */}
            <div className="header-clock-container">
              <Clock size={14} style={{ color: 'var(--primary-500)' }} />
              <span>{currentTime.toLocaleDateString()}</span>
              <span style={{ borderLeft: '1px solid var(--glass-border)', paddingLeft: '8px', color: 'var(--primary-500)' }}>
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>

            {/* Mobile/Tablet Role Badge */}
            <span className="mobile-role-badge" style={{ display: 'none', fontSize: '0.7rem', fontWeight: '700', color: 'var(--primary-500)', textTransform: 'uppercase', letterSpacing: '0.05em', backgroundColor: 'var(--primary-100)', padding: '4px 10px', borderRadius: '12px' }}>
              {role}
            </span>

            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleTheme}
              style={{
                background: 'var(--surface-200)',
                border: 'none',
                color: 'var(--text-main)',
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              className="hover-btn"
            >
              {isDark ? <Sun size={18} style={{ color: '#fbbf24' }} /> : <Moon size={18} style={{ color: '#475569' }} />}
            </button>

            {/* Notifications Icon UI */}
            <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
              <Bell size={20} />
              <div style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '6px',
                height: '6px',
                backgroundColor: 'var(--danger-500)',
                borderRadius: '50%'
              }}/>
            </div>

            {/* Profile Dropdown */}
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <div 
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', borderLeft: '1px solid var(--glass-border)', paddingLeft: '16px' }}
              >
                {profileData.avatar ? (
                  <img 
                    src={profileData.avatar} 
                    alt="Profile Avatar" 
                    style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-100)' }}
                  />
                ) : (
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 8px rgba(139, 92, 246, 0.15)'
                  }}>
                    {getInitials(profileData.full_name)}
                  </div>
                )}
                <ChevronDown size={14} style={{ color: 'var(--text-muted)', transform: isProfileDropdownOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
              </div>

              {/* Dropdown Menu Container */}
              {isProfileDropdownOpen && (
                <div 
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '48px',
                    width: '220px',
                    padding: '8px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                    zIndex: 200,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--glass-border)', marginBottom: '4px' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--surface-900)' }}>{profileData.full_name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>@{username}</p>
                  </div>

                  <Link 
                    to={getProfilePath()} 
                    onClick={() => setIsProfileDropdownOpen(false)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: 'var(--text-main)',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: '500'
                    }}
                    className="dropdown-item"
                  >
                    <UserIcon size={16} />
                    <span>My Profile</span>
                  </Link>

                  <a 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); setIsProfileDropdownOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: 'var(--text-main)',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: '500'
                    }}
                    className="dropdown-item"
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </a>

                  <div 
                    onClick={() => { toggleTheme(); setIsProfileDropdownOpen(false); }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      color: 'var(--text-main)',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                    className="dropdown-item"
                  >
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                    <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
                  </div>

                  <button 
                    onClick={handleLogout}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'none',
                      width: '100%',
                      textAlign: 'left',
                      color: 'var(--danger-500)',
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                    className="dropdown-item logout"
                  >
                    <LogOut size={16} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Dynamic page container */}
        <main className="slide-up" style={{ 
          flex: 1, 
          padding: '30px', 
          overflowY: 'auto',
          background: 'transparent'
        }}>
          {/* Breadcrumb / Section Header context */}
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--surface-900)', letterSpacing: '-0.025em' }}>
              {title}
            </h1>
          </div>

          {/* Children component container */}
          <div className="content-container glass-panel" style={{ minHeight: 'calc(100% - 60px)' }}>
            {children}
          </div>
        </main>
      </div>

      <Toast />

      {/* Styling Classes */}
      <style>{`
        .sidebar-link:hover {
          background-color: var(--surface-200) !important;
          color: var(--text-main) !important;
        }
        .sidebar-link:hover svg {
          color: var(--text-main) !important;
        }
        .dropdown-item {
          transition: background-color 0.2s;
        }
        .dropdown-item:hover {
          background-color: var(--surface-200) !important;
        }
        .dropdown-item.logout:hover {
          background-color: rgba(239, 68, 68, 0.08) !important;
        }
        .hover-btn:hover {
          background-color: var(--surface-300) !important;
        }
        @media (max-width: 768px) {
          .desktop-sidebar {
            display: none !important;
          }
          .mobile-menu-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}