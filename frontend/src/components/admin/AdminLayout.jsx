import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  User,
  Users,
  X,
} from 'lucide-react';

const SIDEBAR_WIDTH = 264;

const NAV_ITEMS = [
  { label: 'Overview', path: '/admin', exact: true, icon: LayoutDashboard },
  { label: 'Hotels', path: '/admin/hotels', exact: false, icon: Building2 },
  { label: 'Rooms', path: '/admin/rooms', exact: false, icon: BedDouble },
  { label: 'Bookings', path: '/admin/bookings', exact: false, icon: CalendarCheck },
  { label: 'Users', path: '/admin/users', exact: false, icon: Users },
];

const PAGE_TITLES = [
  { path: '/admin/hotels', title: 'Hotel Properties', eyebrow: 'INVENTORY' },
  { path: '/admin/rooms', title: 'Rooms & Pricing', eyebrow: 'INVENTORY' },
  { path: '/admin/bookings', title: 'Reservations', eyebrow: 'OPERATIONS' },
  { path: '/admin/users', title: 'Guest & Staff Accounts', eyebrow: 'DIRECTORY' },
  { path: '/admin', title: 'Executive Overview', eyebrow: 'ADMIN CONSOLE' },
];

function SidebarContent({ pathname, adminUser, onNavigate, onLogout }) {
  const isItemActive = (item) =>
    item.exact ? pathname === item.path : pathname.startsWith(item.path);

  const initial = (adminUser.name || 'A').charAt(0).toUpperCase();

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#13262F',
        color: '#FAF8F5',
        p: 2.5,
      }}
    >
      {/* Brand Mark */}
      <Box
        component={Link}
        to="/admin"
        onClick={onNavigate}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          textDecoration: 'none',
          color: '#FFFFFF',
          px: 1,
          py: 1,
          mb: 3,
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            bgcolor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(200, 155, 103, 0.4)',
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
              fontSize: '1.35rem',
              letterSpacing: '0.08em',
              color: '#FFFFFF',
            }}
          >
            AURELIA
          </Typography>
          <Typography
            sx={{
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.24em',
              color: '#E4C196',
              mt: 0.3,
            }}
          >
            ADMIN CONSOLE
          </Typography>
        </Box>
      </Box>

      {/* Main Nav */}
      <Typography
        variant="overline"
        sx={{
          px: 1.5,
          mb: 1,
          color: 'rgba(250, 248, 245, 0.48)',
          fontSize: '0.68rem',
          letterSpacing: '0.16em',
          fontWeight: 700,
        }}
      >
        WORKSPACE
      </Typography>
      <List sx={{ p: 0, flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <ListItemButton
              key={item.path}
              component={Link}
              to={item.path}
              onClick={onNavigate}
              sx={{
                borderRadius: 2.5,
                mb: 0.75,
                px: 1.5,
                py: 1.15,
                color: active ? '#FFFFFF' : 'rgba(250, 248, 245, 0.74)',
                bgcolor: active ? 'rgba(181, 131, 75, 0.22)' : 'transparent',
                border: '1px solid',
                borderColor: active ? 'rgba(200, 155, 103, 0.4)' : 'transparent',
                '&:hover': {
                  bgcolor: active ? 'rgba(181, 131, 75, 0.28)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#FFFFFF',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: active ? '#E4C196' : 'rgba(250, 248, 245, 0.65)' }}>
                <Icon size={18} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: { fontSize: '0.92rem', fontWeight: active ? 700 : 500 },
                  },
                }}
              />
            </ListItemButton>
          );
        })}

        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', my: 2.5 }} />

        <Typography
          variant="overline"
          sx={{
            px: 1.5,
            mb: 1,
            display: 'block',
            color: 'rgba(250, 248, 245, 0.48)',
            fontSize: '0.68rem',
            letterSpacing: '0.16em',
            fontWeight: 700,
          }}
        >
          QUICK LINKS
        </Typography>

        <ListItemButton
          component={Link}
          to="/"
          onClick={onNavigate}
          sx={{
            borderRadius: 2.5,
            mb: 0.75,
            px: 1.5,
            py: 1,
            color: 'rgba(250, 248, 245, 0.78)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)', color: '#FFFFFF' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: 'rgba(250, 248, 245, 0.65)' }}>
            <ExternalLink size={17} />
          </ListItemIcon>
          <ListItemText
            primary="Public Storefront"
            slotProps={{ primary: { sx: { fontSize: '0.9rem', fontWeight: 500 } } }}
          />
        </ListItemButton>

        <ListItemButton
          component={Link}
          to="/profile"
          onClick={onNavigate}
          sx={{
            borderRadius: 2.5,
            px: 1.5,
            py: 1,
            color: 'rgba(250, 248, 245, 0.78)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)', color: '#FFFFFF' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: 'rgba(250, 248, 245, 0.65)' }}>
            <User size={17} />
          </ListItemIcon>
          <ListItemText
            primary="Admin Profile"
            slotProps={{ primary: { sx: { fontSize: '0.9rem', fontWeight: 500 } } }}
          />
        </ListItemButton>
      </List>

      {/* Admin Identity Footer */}
      <Box
        sx={{
          mt: 2,
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.75 }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: '#B5834B',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            {initial}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700 }} noWrap>
              {adminUser.name || 'Administrator'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(250, 248, 245, 0.68)', display: 'block' }} noWrap>
              {adminUser.email || 'Admin Session'}
            </Typography>
          </Box>
        </Stack>

        <Button
          fullWidth
          size="small"
          variant="outlined"
          startIcon={<LogOut size={15} />}
          onClick={onLogout}
          sx={{
            color: '#FAF8F5',
            borderColor: 'rgba(255, 255, 255, 0.24)',
            '&:hover': {
              borderColor: '#E4C196',
              bgcolor: 'rgba(255, 255, 255, 0.08)',
            },
          }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );
}

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const adminUser = {
    name: localStorage.getItem('name') || 'Administrator',
    email: localStorage.getItem('email') || '',
  };

  const activeMeta =
    PAGE_TITLES.find((entry) =>
      entry.path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(entry.path)
    ) || PAGE_TITLES[PAGE_TITLES.length - 1];

  const handleLogout = () => {
    setMobileOpen(false);
    localStorage.clear();
    window.dispatchEvent(new Event('userUpdated'));
    navigate('/admin/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Desktop Fixed Sidebar */}
      <Box
        component="aside"
        aria-label="Admin sidebar navigation"
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          display: { xs: 'none', lg: 'block' },
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <SidebarContent
          pathname={location.pathname}
          adminUser={adminUser}
          onNavigate={() => {}}
          onLogout={handleLogout}
        />
      </Box>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        slotProps={{
          paper: {
            sx: { width: SIDEBAR_WIDTH, border: 'none' },
          },
        }}
      >
        <Box sx={{ position: 'relative', height: '100%' }}>
          <IconButton
            aria-label="Close admin sidebar"
            onClick={() => setMobileOpen(false)}
            sx={{ position: 'absolute', top: 14, right: 12, zIndex: 2, color: '#FAF8F5' }}
          >
            <X size={18} />
          </IconButton>
          <SidebarContent
            pathname={location.pathname}
            adminUser={adminUser}
            onNavigate={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        </Box>
      </Drawer>

      {/* Right Main Area */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Admin Top Header */}
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            height: 68,
            px: { xs: 2, sm: 3, md: 4 },
            bgcolor: 'rgba(250, 248, 245, 0.94)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <IconButton
              aria-label="Open admin navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{
                display: { xs: 'inline-flex', lg: 'none' },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                color: 'primary.main',
              }}
            >
              <MenuIcon size={19} />
            </IconButton>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="caption"
                sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.14em', display: 'block', lineHeight: 1.1 }}
              >
                {activeMeta.eyebrow}
              </Typography>
              <Typography variant="h5" sx={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', lineHeight: 1.1 }} noWrap>
                {activeMeta.title}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.25} alignItems="center">
            <Button
              component={Link}
              to="/"
              size="small"
              variant="outlined"
              startIcon={<ExternalLink size={14} />}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Storefront
            </Button>
            <Button
              component={Link}
              to="/profile"
              size="small"
              sx={{
                pl: 0.6,
                pr: 1.25,
                py: 0.45,
                borderRadius: 9999,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
                gap: 1,
              }}
            >
              <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', fontSize: '0.78rem', fontWeight: 700 }}>
                {(adminUser.name || 'A').charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                {adminUser.name}
              </Typography>
            </Button>
          </Stack>
        </Box>

        {/* Workspace Canvas */}
        <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1440, width: '100%', mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
