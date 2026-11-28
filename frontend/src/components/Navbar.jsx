import { useEffect, useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  ChevronDown,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu as MenuIcon,
  User,
  UserPlus,
  X,
} from 'lucide-react';

function readUserFromStorage() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  return {
    name: localStorage.getItem('name') || 'Guest',
    role: localStorage.getItem('role') || 'customer',
    email: localStorage.getItem('email') || '',
  };
}

function BrandLogo({ light = false }) {
  return (
    <Box
      component={Link}
      to="/"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.5,
        textDecoration: 'none',
        color: light ? '#FFFFFF' : 'primary.main',
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          width: 38,
          height: 38,
          borderRadius: '10px',
          bgcolor: light ? 'rgba(255,255,255,0.12)' : 'primary.main',
          border: '1px solid',
          borderColor: light ? 'rgba(255,255,255,0.22)' : 'transparent',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 20V10.5a7 7 0 0 1 14 0V20"
            stroke="#C89B67"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M3 20h18M9 20v-6.5a3 3 0 0 1 6 0V20"
            stroke="#FAF8F5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </Box>
      <Box sx={{ lineHeight: 1 }}>
        <Typography
          sx={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.45rem',
            letterSpacing: '0.08em',
            lineHeight: 1,
            color: light ? '#FFFFFF' : 'primary.main',
          }}
        >
          AURELIA
        </Typography>
        <Typography
          sx={{
            fontSize: '0.625rem',
            fontWeight: 700,
            letterSpacing: '0.26em',
            color: 'secondary.main',
            mt: 0.35,
          }}
        >
          STAYS & SUITES
        </Typography>
      </Box>
    </Box>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(readUserFromStorage);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  useEffect(() => {
    const syncUser = () => setUser(readUserFromStorage());

    window.addEventListener('storage', syncUser);
    window.addEventListener('userUpdated', syncUser);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('userUpdated', syncUser);
    };
  }, []);

  const handleLogout = () => {
    setMenuAnchor(null);
    setMobileOpen(false);
    localStorage.clear();
    setUser(null);
    window.dispatchEvent(new Event('userUpdated'));
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleExploreProperties = () => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById('properties');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#properties');
  };

  const navLinkSx = (active) => ({
    px: 1.75,
    py: 1,
    borderRadius: 9999,
    fontSize: '0.9rem',
    fontWeight: active ? 700 : 500,
    color: active ? 'primary.main' : 'text.secondary',
    bgcolor: active ? 'rgba(19, 38, 47, 0.07)' : 'transparent',
    '&:hover': {
      color: 'primary.main',
      bgcolor: 'rgba(19, 38, 47, 0.05)',
    },
  });

  const userInitial = (user?.name || 'G').charAt(0).toUpperCase();

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(250, 248, 245, 0.92)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 68, md: 76 },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <BrandLogo />

            {/* Desktop Navigation */}
            <Box
              component="nav"
              aria-label="Main navigation"
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 0.75,
              }}
            >
              <Button component={Link} to="/" sx={navLinkSx(isActive('/'))}>
                Home
              </Button>
              <Button onClick={handleExploreProperties} sx={navLinkSx(false)}>
                Properties
              </Button>
              {user && (
                <Button component={Link} to="/my-bookings" sx={navLinkSx(isActive('/my-bookings'))}>
                  My Bookings
                </Button>
              )}
              {user?.role === 'admin' && (
                <Button
                  component={Link}
                  to="/admin"
                  startIcon={<LayoutDashboard size={16} />}
                  sx={{
                    ...navLinkSx(isActive('/admin')),
                    color: isActive('/admin') ? 'secondary.dark' : 'secondary.dark',
                    bgcolor: isActive('/admin') ? 'rgba(181, 131, 75, 0.16)' : 'rgba(181, 131, 75, 0.08)',
                  }}
                >
                  Admin Console
                </Button>
              )}
            </Box>

            {/* Desktop Auth / Account Controls */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.25 }}>
              {user ? (
                <>
                  <Button
                    onClick={(e) => setMenuAnchor(e.currentTarget)}
                    aria-haspopup="true"
                    aria-expanded={Boolean(menuAnchor)}
                    sx={{
                      pl: 0.75,
                      pr: 1.5,
                      py: 0.6,
                      borderRadius: 9999,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      gap: 1,
                      '&:hover': {
                        borderColor: 'secondary.main',
                        bgcolor: 'background.paper',
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 30,
                        height: 30,
                        bgcolor: 'primary.main',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                      }}
                    >
                      {userInitial}
                    </Avatar>
                    <Typography variant="body2" sx={{ fontWeight: 600, maxWidth: 140 }} noWrap>
                      {user.name}
                    </Typography>
                    <ChevronDown size={15} />
                  </Button>

                  <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={() => setMenuAnchor(null)}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    slotProps={{
                      paper: {
                        sx: {
                          mt: 1,
                          minWidth: 210,
                          borderRadius: 3,
                          border: '1px solid',
                          borderColor: 'divider',
                          boxShadow: '0 14px 36px rgba(19, 38, 47, 0.12)',
                        },
                      },
                    }}
                  >
                    <Box sx={{ px: 2, py: 1.25 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                        {user.role} Account
                      </Typography>
                    </Box>
                    <Divider />
                    <MenuItem
                      component={Link}
                      to="/profile"
                      onClick={() => setMenuAnchor(null)}
                      sx={{ py: 1.2, gap: 1.25 }}
                    >
                      <User size={16} />
                      My Profile
                    </MenuItem>
                    <MenuItem
                      component={Link}
                      to="/my-bookings"
                      onClick={() => setMenuAnchor(null)}
                      sx={{ py: 1.2, gap: 1.25 }}
                    >
                      <CalendarCheck size={16} />
                      My Bookings
                    </MenuItem>
                    {user.role === 'admin' && (
                      <MenuItem
                        component={Link}
                        to="/admin"
                        onClick={() => setMenuAnchor(null)}
                        sx={{ py: 1.2, gap: 1.25 }}
                      >
                        <LayoutDashboard size={16} />
                        Admin Dashboard
                      </MenuItem>
                    )}
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ py: 1.2, gap: 1.25, color: 'error.main' }}>
                      <LogOut size={16} />
                      Sign Out
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button component={Link} to="/login" variant="text" sx={{ color: 'text.primary', fontWeight: 600 }}>
                    Sign In
                  </Button>
                  <Button component={Link} to="/register" variant="contained" color="primary">
                    Create Account
                  </Button>
                </>
              )}
            </Box>

            {/* Mobile Menu Button */}
            <IconButton
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{
                display: { xs: 'inline-flex', md: 'none' },
                color: 'primary.main',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2.5,
              }}
            >
              <MenuIcon size={20} />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: 300,
              bgcolor: 'background.default',
              p: 2.5,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
          <BrandLogo />
          <IconButton aria-label="Close navigation menu" onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </IconButton>
        </Box>

        {user && (
          <Box
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 3,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>{userInitial}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                {user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                {user.role}
              </Typography>
            </Box>
          </Box>
        )}

        <List sx={{ flex: 1 }}>
          <ListItemButton component={Link} to="/" onClick={() => setMobileOpen(false)} selected={isActive('/')} sx={{ borderRadius: 2, mb: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}><Home size={18} /></ListItemIcon>
            <ListItemText primary="Home" />
          </ListItemButton>
          <ListItemButton onClick={handleExploreProperties} sx={{ borderRadius: 2, mb: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}><Building2 size={18} /></ListItemIcon>
            <ListItemText primary="Properties" />
          </ListItemButton>

          {user ? (
            <>
              <ListItemButton component={Link} to="/my-bookings" onClick={() => setMobileOpen(false)} selected={isActive('/my-bookings')} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}><CalendarCheck size={18} /></ListItemIcon>
                <ListItemText primary="My Bookings" />
              </ListItemButton>
              <ListItemButton component={Link} to="/profile" onClick={() => setMobileOpen(false)} selected={isActive('/profile')} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}><User size={18} /></ListItemIcon>
                <ListItemText primary="Profile" />
              </ListItemButton>
              {user.role === 'admin' && (
                <ListItemButton component={Link} to="/admin" onClick={() => setMobileOpen(false)} selected={isActive('/admin')} sx={{ borderRadius: 2, mb: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}><LayoutDashboard size={18} /></ListItemIcon>
                  <ListItemText primary="Admin Console" />
                </ListItemButton>
              )}
            </>
          ) : (
            <>
              <ListItemButton component={Link} to="/login" onClick={() => setMobileOpen(false)} selected={isActive('/login')} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}><LogIn size={18} /></ListItemIcon>
                <ListItemText primary="Sign In" />
              </ListItemButton>
              <ListItemButton component={Link} to="/register" onClick={() => setMobileOpen(false)} selected={isActive('/register')} sx={{ borderRadius: 2, mb: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 36 }}><UserPlus size={18} /></ListItemIcon>
                <ListItemText primary="Create Account" />
              </ListItemButton>
            </>
          )}
        </List>

        {user && (
          <Button
            fullWidth
            variant="outlined"
            color="error"
            startIcon={<LogOut size={16} />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
        )}
      </Drawer>
    </>
  );
}
