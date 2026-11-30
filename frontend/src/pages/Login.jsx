import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../api/api';
import { useNotification } from '../components/common/notificationContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MEMBER_HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    text: 'Track upcoming stays and reservation details anytime',
  },
  {
    icon: CheckCircle2,
    text: 'Complete online payments directly in My Bookings',
  },
  {
    icon: ShieldCheck,
    text: 'Manage cancellations and guest profile settings',
  },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();

  const redirectedFrom = location.state?.from || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const normalizedEmail = email.trim();
      const res = await api.post('/auth/login', {
        email: normalizedEmail,
        password,
      });
      const { token, user } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', user.role);
      localStorage.setItem('name', user.name ?? '');
      localStorage.setItem('email', normalizedEmail);

      window.dispatchEvent(new Event('userUpdated'));
      notify(`Welcome back, ${user.name || 'Guest'}!`, 'success');

      if (user.role === 'admin') {
        navigate(redirectedFrom?.pathname?.startsWith('/admin') ? redirectedFrom.pathname : '/admin', {
          replace: true,
        });
      } else if (redirectedFrom?.pathname && !redirectedFrom.pathname.startsWith('/admin')) {
        navigate(`${redirectedFrom.pathname}${redirectedFrom.search || ''}`, {
          state: redirectedFrom.state,
          replace: true,
        });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Invalid email or password. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="main"
      sx={{
        flex: 1,
        display: 'flex',
        minHeight: 'calc(100vh - 76px)',
        bgcolor: 'background.default',
      }}
    >
      <Grid container sx={{ flex: 1 }}>
        {/* Left Editorial Photography Column */}
        <Grid
          size={{ xs: 12, md: 5.5, lg: 6 }}
          sx={{
            display: { xs: 'none', md: 'flex' },
            position: 'relative',
            overflow: 'hidden',
            bgcolor: 'primary.dark',
            color: '#FFFFFF',
            p: { md: 5, lg: 7 },
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box
            component="img"
            src="/images/hotel-lobby-2.jpg"
            alt="Sunlit hotel reception lounge with warm stone and walnut wood accents"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(12, 24, 30, 0.58) 0%, rgba(12, 24, 30, 0.42) 40%, rgba(12, 24, 30, 0.9) 100%)',
            }}
          />

          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Chip
              icon={<Sparkles size={14} color="#C89B67" />}
              label="AURELIA STAYS GUEST PORTAL"
              sx={{
                bgcolor: 'rgba(19, 38, 47, 0.72)',
                color: '#FAF8F5',
                border: '1px solid rgba(200, 155, 103, 0.45)',
                backdropFilter: 'blur(8px)',
                fontSize: '0.72rem',
                letterSpacing: '0.14em',
              }}
            />
          </Box>

          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 480 }}>
            <Typography
              variant="h2"
              sx={{
                color: '#FFFFFF',
                fontSize: { md: '2.4rem', lg: '2.9rem' },
                mb: 2,
              }}
            >
              Arrive to Calm, Effortless Stays.
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: 'rgba(250, 248, 245, 0.85)', lineHeight: 1.7, mb: 4 }}
            >
              Sign in to access upcoming reservations, instant payment status, and curated hotel rooms.
            </Typography>

            <Stack spacing={1.75}>
              {MEMBER_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <Stack key={item.text} direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 2,
                        bgcolor: 'rgba(200, 155, 103, 0.18)',
                        border: '1px solid rgba(200, 155, 103, 0.35)',
                        color: '#E4C196',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={16} />
                    </Box>
                    <Typography variant="body2" sx={{ color: 'rgba(250, 248, 245, 0.9)' }}>
                      {item.text}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Box>
        </Grid>

        {/* Right Sign-In Form Column */}
        <Grid
          size={{ xs: 12, md: 6.5, lg: 6 }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: { xs: 5, md: 6 },
            px: { xs: 2, sm: 4, md: 6 },
          }}
        >
          <Container maxWidth="xs" disableGutters sx={{ maxWidth: 440 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4.5 },
                borderRadius: 4,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                boxShadow: '0 16px 40px rgba(19, 38, 47, 0.06)',
              }}
            >
              <Typography
                variant="overline"
                sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em' }}
              >
                GUEST SIGN IN
              </Typography>
              <Typography variant="h2" sx={{ fontSize: '2.2rem', mt: 0.5, mb: 1 }}>
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                Sign in with your account email and password to manage bookings.
              </Typography>

              {redirectedFrom && (
                <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2.5 }}>
                  Please sign in to continue with your requested page.
                </Alert>
              )}

              {error && (
                <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2.25}>
                  <TextField
                    fullWidth
                    required
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    error={Boolean(fieldErrors.email)}
                    helperText={fieldErrors.email || ''}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Mail size={17} color="#9A6C39" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <TextField
                    fullWidth
                    required
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password || ''}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock size={17} color="#9A6C39" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              onClick={() => setShowPassword((prev) => !prev)}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                    endIcon={!loading ? <ArrowRight size={17} /> : null}
                    sx={{ py: 1.4, mt: 0.5 }}
                  >
                    {loading ? 'Signing In...' : 'Sign In'}
                  </Button>
                </Stack>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Stack spacing={1.5} alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  New to Aurelia Stays?{' '}
                  <MuiLink
                    component={Link}
                    to="/register"
                    underline="hover"
                    sx={{ color: 'secondary.dark', fontWeight: 700 }}
                  >
                    Create an Account
                  </MuiLink>
                </Typography>
                <MuiLink
                  component={Link}
                  to="/admin/login"
                  underline="hover"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    color: 'text.secondary',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  <ShieldCheck size={15} color="#9A6C39" />
                  Staff & Administrator Portal
                </MuiLink>
              </Stack>
            </Paper>
          </Container>
        </Grid>
      </Grid>
    </Box>
  );
}
