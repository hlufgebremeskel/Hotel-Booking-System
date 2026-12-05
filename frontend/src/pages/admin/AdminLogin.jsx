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
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/api';
import { useNotification } from '../../components/common/notificationContext';
import { EMAIL_REGEX } from '../../utils/dateUtils';
import { HERO_IMAGE } from '../../utils/hotelMedia';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Administrator email is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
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

      if (user.role !== 'admin') {
        setError('Access denied. This console is restricted to administrator accounts.');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('role', user.role);
      localStorage.setItem('name', user.name ?? '');
      localStorage.setItem('email', normalizedEmail);

      window.dispatchEvent(new Event('userUpdated'));
      notify(`Welcome to the Admin Console, ${user.name || 'Administrator'}.`, 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Authentication failed. Verify your administrator credentials and try again.';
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
        position: 'relative',
        minHeight: 'calc(100vh - 76px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#0C181E',
        py: { xs: 5, md: 8 },
        px: 2,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Architectural Backdrop */}
      <Box
        component="img"
        src={HERO_IMAGE}
        alt=""
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.2,
          filter: 'grayscale(30%)',
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at top center, rgba(181, 131, 75, 0.16) 0%, rgba(12, 24, 30, 0.94) 65%)',
        }}
      />

      <Container maxWidth="xs" sx={{ position: 'relative', zIndex: 1, maxWidth: 460 }} disableGutters>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Chip
            icon={<ShieldCheck size={14} color="#E4C196" />}
            label="RESTRICTED · STAFF & ADMIN PORTAL"
            sx={{
              bgcolor: 'rgba(19, 38, 47, 0.88)',
              color: '#FAF8F5',
              border: '1px solid rgba(200, 155, 103, 0.45)',
              fontSize: '0.7rem',
              letterSpacing: '0.14em',
              fontWeight: 700,
            }}
          />
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3.5, sm: 4.5 },
            borderRadius: 4,
            bgcolor: '#FFFFFF',
            color: 'text.primary',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 28px 64px rgba(0, 0, 0, 0.45)',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: 'primary.main',
                color: '#E4C196',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldAlert size={22} />
            </Box>
            <Box>
              <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.14em', display: 'block', lineHeight: 1.2 }}>
                MANAGEMENT CONSOLE
              </Typography>
              <Typography variant="h3" sx={{ fontSize: '1.9rem', color: 'primary.main', lineHeight: 1.15 }}>
                Administrator Sign In
              </Typography>
            </Box>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
            Authorized hotel administrators may sign in to manage properties, rooms, reservations, and guest accounts.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleLogin} noValidate>
            <Stack spacing={2.25}>
              <TextField
                fullWidth
                required
                label="Administrator Email"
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
                color="secondary"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                endIcon={!loading ? <ArrowRight size={17} /> : null}
                sx={{ py: 1.4, mt: 0.5 }}
              >
                {loading ? 'Authenticating...' : 'Enter Admin Console'}
              </Button>
            </Stack>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <MuiLink
              component={Link}
              to="/login"
              underline="hover"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.65,
                color: 'text.secondary',
                fontSize: '0.85rem',
                fontWeight: 600,
                '&:hover': { color: 'primary.main' },
              }}
            >
              <ArrowLeft size={14} />
              Guest Sign In
            </MuiLink>

            <MuiLink
              component={Link}
              to="/"
              underline="hover"
              sx={{
                color: 'text.secondary',
                fontSize: '0.85rem',
                fontWeight: 600,
                '&:hover': { color: 'primary.main' },
              }}
            >
              Return to Storefront
            </MuiLink>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
