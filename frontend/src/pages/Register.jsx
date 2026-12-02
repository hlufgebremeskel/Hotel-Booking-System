import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import api from '../api/api';
import { useNotification } from '../components/common/notificationContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ACCOUNT_BENEFITS = [
  {
    icon: BedDouble,
    text: 'Direct access to live hotel rooms and instant reservations',
  },
  {
    icon: CheckCircle2,
    text: 'Centralized My Bookings dashboard for payments and receipts',
  },
  {
    icon: User,
    text: 'Manage your guest profile details seamlessly',
  },
];

export default function Register() {
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name is required.';
    }
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Use at least 6 characters for security.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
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
      await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      notify('Account created successfully! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Registration failed. This email may already be registered.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const clearFieldError = (key) => {
    setError('');
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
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
            src="/images/hotel-terrace-3.jpg"
            alt="Scenic evening hotel rooftop terrace with warm architectural lighting"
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
                'linear-gradient(180deg, rgba(12, 24, 30, 0.52) 0%, rgba(12, 24, 30, 0.44) 40%, rgba(12, 24, 30, 0.9) 100%)',
            }}
          />

          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Chip
              icon={<Sparkles size={14} color="#C89B67" />}
              label="AURELIA STAYS MEMBERSHIP"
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
              Reserve Directly With Peace of Mind.
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: 'rgba(250, 248, 245, 0.85)', lineHeight: 1.7, mb: 4 }}
            >
              Create your guest profile in moments to book available rooms and manage every itinerary detail in one calm workspace.
            </Typography>

            <Stack spacing={1.75}>
              {ACCOUNT_BENEFITS.map((item) => {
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

        {/* Right Registration Form Column */}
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
                GUEST REGISTRATION
              </Typography>
              <Typography variant="h2" sx={{ fontSize: '2.2rem', mt: 0.5, mb: 1 }}>
                Create Account
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                Set up your guest account to book rooms and track reservations.
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2.15}>
                  <TextField
                    fullWidth
                    required
                    label="Full Name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    error={Boolean(fieldErrors.name)}
                    helperText={fieldErrors.name || ''}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <User size={17} color="#9A6C39" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <TextField
                    fullWidth
                    required
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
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
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password || 'Minimum 6 characters'}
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

                  <TextField
                    fullWidth
                    required
                    label="Confirm Password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    error={Boolean(fieldErrors.confirmPassword)}
                    helperText={fieldErrors.confirmPassword || ''}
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
                              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                              onClick={() => setShowConfirm((prev) => !prev)}
                              edge="end"
                              size="small"
                            >
                              {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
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
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </Stack>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Stack spacing={1.5} alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <MuiLink
                    component={Link}
                    to="/login"
                    underline="hover"
                    sx={{ color: 'secondary.dark', fontWeight: 700 }}
                  >
                    Sign In
                  </MuiLink>
                </Typography>
                <MuiLink
                  component={Link}
                  to="/"
                  underline="hover"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.65,
                    color: 'text.secondary',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  <ArrowLeft size={14} />
                  Back to Home
                </MuiLink>
              </Stack>
            </Paper>
          </Container>
        </Grid>
      </Grid>
    </Box>
  );
}
