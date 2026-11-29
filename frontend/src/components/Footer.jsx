import { Box, Container, Divider, Grid, Link as MuiLink, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        bgcolor: '#13262F',
        color: '#FAF8F5',
        pt: { xs: 7, md: 9 },
        pb: 4,
        borderTop: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Brand Column */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box
                aria-hidden="true"
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  bgcolor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(200, 155, 103, 0.35)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 20V10.5a7 7 0 0 1 14 0V20" stroke="#C89B67" strokeWidth="1.9" strokeLinecap="round" />
                  <path d="M3 20h18M9 20v-6.5a3 3 0 0 1 6 0V20" stroke="#FAF8F5" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1.4rem',
                    letterSpacing: '0.08em',
                    lineHeight: 1,
                  }}
                >
                  AURELIA STAYS
                </Typography>
                <Typography sx={{ fontSize: '0.65rem', letterSpacing: '0.24em', color: '#C89B67', mt: 0.4 }}>
                  CURATED HOSPITALITY
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" sx={{ color: 'rgba(250, 248, 245, 0.72)', maxWidth: 340, lineHeight: 1.75 }}>
              Thoughtfully curated hotels and suites designed for calm stays, transparent direct rates, and effortless reservations.
            </Typography>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, mt: 2.5, px: 1.5, py: 0.75, borderRadius: 9999, bgcolor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <ShieldCheck size={15} color="#C89B67" />
              <Typography variant="caption" sx={{ color: 'rgba(250, 248, 245, 0.85)', fontWeight: 500 }}>
                Verified Direct Property Inventory
              </Typography>
            </Box>
          </Grid>

          {/* Explore Links */}
          <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
            <Typography
              variant="overline"
              sx={{ color: '#C89B67', fontWeight: 700, letterSpacing: '0.14em', display: 'block', mb: 1.5 }}
            >
              Explore
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              <MuiLink component={Link} to="/" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                Home
              </MuiLink>
              <MuiLink component={Link} to="/hotels" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                All Properties
              </MuiLink>
              <MuiLink component={Link} to="/#properties" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                Featured Hotels
              </MuiLink>
              <MuiLink component={Link} to="/my-bookings" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                My Bookings
              </MuiLink>
            </Box>
          </Grid>

          {/* Guest Account Links */}
          <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
            <Typography
              variant="overline"
              sx={{ color: '#C89B67', fontWeight: 700, letterSpacing: '0.14em', display: 'block', mb: 1.5 }}
            >
              Account
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              <MuiLink component={Link} to="/login" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                Guest Sign In
              </MuiLink>
              <MuiLink component={Link} to="/register" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                Create Account
              </MuiLink>
              <MuiLink component={Link} to="/profile" underline="hover" sx={{ color: 'rgba(250,248,245,0.78)', fontSize: '0.9rem', '&:hover': { color: '#FFFFFF' } }}>
                Account Settings
              </MuiLink>
              <MuiLink component={Link} to="/admin/login" underline="hover" sx={{ color: 'rgba(250,248,245,0.6)', fontSize: '0.85rem', '&:hover': { color: '#FFFFFF' } }}>
                Staff & Admin Portal
              </MuiLink>
            </Box>
          </Grid>

          {/* Concierge Info */}
          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <Typography
              variant="overline"
              sx={{ color: '#C89B67', fontWeight: 700, letterSpacing: '0.14em', display: 'block', mb: 1.5 }}
            >
              Guest Concierge
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, color: 'rgba(250,248,245,0.78)', fontSize: '0.88rem' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Clock size={16} color="#C89B67" />
                <span>Check-in 3:00 PM · Check-out 11:00 AM</span>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Mail size={16} color="#C89B67" />
                <span>concierge@aureliastays.com</span>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <MapPin size={16} color="#C89B67" />
                <span>Direct Hospitality Portfolio</span>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', my: 4 }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Typography variant="caption" sx={{ color: 'rgba(250,248,245,0.6)' }}>
            &copy; {currentYear} Aurelia Stays — Hotel Booking System. All rights reserved.
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(250,248,245,0.55)' }}>
            Instant Room Confirmation · Transparent Nightly Rates
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
