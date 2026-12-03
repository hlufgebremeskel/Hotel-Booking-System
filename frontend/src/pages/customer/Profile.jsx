import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  Building2,
  Calendar,
  CalendarCheck,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  Mail,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import api from '../../api/api';
import { useNotification } from '../../components/common/notificationContext';

function formatMemberDate(dateStr) {
  if (!dateStr) return 'Active Member';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Active Member';
  return `Joined ${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
}

export default function Profile() {
  const { notify } = useNotification();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const mounted = useRef(true);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.get('/auth/me');
      if (!mounted.current) return;
      const profile = res?.data?.data ?? null;
      setUser(profile);
      setName(profile?.name || '');
    } catch (err) {
      console.error('fetch profile', err);
      if (mounted.current) {
        setLoadError(
          err.response?.data?.error || 'Unable to load your profile information right now.'
        );
        setUser(null);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchProfile();
    return () => {
      mounted.current = false;
    };
  }, [fetchProfile]);

  const validate = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name cannot be blank.';
    }
    if (password) {
      if (password.length < 6) {
        errors.password = 'New password must be at least 6 characters.';
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    if (!validate()) return;

    const payload = {};
    if (name.trim() !== (user?.name || '')) {
      payload.name = name.trim();
    }
    if (password) {
      payload.password = password;
    }

    if (Object.keys(payload).length === 0) {
      notify('No changes detected to save.', 'info');
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/auth/me', payload);
      const updated = res?.data?.data ?? user;
      setUser(updated);
      setName(updated?.name || '');
      setPassword('');
      setConfirmPassword('');
      localStorage.setItem('name', updated?.name || '');
      window.dispatchEvent(new Event('userUpdated'));
      notify('Account settings updated successfully.', 'success');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update profile settings.';
      setSaveError(msg);
      notify(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box component="main" sx={{ flex: 1, pb: 8 }}>
        <Box sx={{ bgcolor: 'primary.main', py: 5 }}>
          <Container maxWidth="xl">
            <Skeleton width={220} height={24} sx={{ bgcolor: 'rgba(255,255,255,0.14)', mb: 2 }} />
            <Skeleton width="40%" height={48} sx={{ bgcolor: 'rgba(255,255,255,0.14)' }} />
          </Container>
        </Box>
        <Container maxWidth="xl" sx={{ mt: 5 }}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Skeleton variant="rounded" height={340} sx={{ borderRadius: 4 }} />
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (loadError || !user) {
    return (
      <Box component="main" sx={{ flex: 1, pb: 8 }}>
        <Box sx={{ bgcolor: 'primary.main', color: '#FFFFFF', py: 5 }}>
          <Container maxWidth="xl">
            <Typography variant="h2" sx={{ color: '#FFFFFF' }}>
              Account Settings
            </Typography>
          </Container>
        </Box>
        <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
          <Alert
            severity="error"
            sx={{ mb: 3, borderRadius: 3, textAlign: 'left' }}
            action={
              <Button color="inherit" size="small" onClick={fetchProfile}>
                Retry
              </Button>
            }
          >
            {loadError || 'User profile could not be loaded.'}
          </Alert>
          <Button component={Link} to="/" variant="outlined">
            Return Home
          </Button>
        </Container>
      </Box>
    );
  }

  const userInitial = (user.name || user.email || 'U').charAt(0).toUpperCase();
  const isAdmin = user.role === 'admin';

  return (
    <Box component="main" sx={{ flex: 1, pb: { xs: 7, md: 10 } }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'primary.main', color: '#FFFFFF', pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 6 } }}>
        <Container maxWidth="xl">
          <Typography variant="overline" sx={{ color: '#E4C196', fontWeight: 700, letterSpacing: '0.16em' }}>
            ACCOUNT & SECURITY
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.1rem', md: '3rem' }, color: '#FFFFFF', mt: 0.5 }}>
            My Profile
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(250,248,245,0.78)', mt: 1 }}>
            Update your display name, review account details, and manage password security.
          </Typography>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ mt: 5 }}>
        <Grid container spacing={4} alignItems="flex-start">
          {/* Left Account Identity Summary */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent sx={{ p: 3.5, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    width: 88,
                    height: 88,
                    mx: 'auto',
                    mb: 2,
                    bgcolor: 'primary.main',
                    color: '#E4C196',
                    fontFamily: 'var(--font-display)',
                    fontSize: '2.4rem',
                    fontWeight: 700,
                    border: '3px solid var(--color-brass-400)',
                  }}
                >
                  {userInitial}
                </Avatar>

                <Typography variant="h4" sx={{ fontSize: '1.65rem', mb: 0.5 }}>
                  {user.name || 'Guest'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {user.email}
                </Typography>

                <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
                  <Chip
                    size="small"
                    icon={<ShieldCheck size={13} />}
                    label={isAdmin ? 'Administrator' : 'Guest Member'}
                    sx={{
                      bgcolor: isAdmin ? 'var(--color-brass-100)' : 'var(--color-limestone)',
                      color: isAdmin ? 'secondary.dark' : 'primary.main',
                      fontWeight: 700,
                    }}
                  />
                  <Chip
                    size="small"
                    icon={<Calendar size={13} />}
                    label={formatMemberDate(user.created_at)}
                    sx={{ bgcolor: 'var(--color-limestone)', fontWeight: 600 }}
                  />
                </Stack>

                <Divider sx={{ mb: 2.5 }} />

                <Stack spacing={1.25}>
                  <Button
                    component={Link}
                    to="/my-bookings"
                    fullWidth
                    variant="outlined"
                    startIcon={<CalendarCheck size={16} />}
                    endIcon={<ArrowRight size={15} />}
                    sx={{ justifyContent: 'space-between' }}
                  >
                    <span>My Bookings</span>
                  </Button>
                  <Button
                    component={Link}
                    to="/hotels"
                    fullWidth
                    variant="outlined"
                    startIcon={<Building2 size={16} />}
                    endIcon={<ArrowRight size={15} />}
                    sx={{ justifyContent: 'space-between' }}
                  >
                    <span>Browse Properties</span>
                  </Button>
                  {isAdmin && (
                    <Button
                      component={Link}
                      to="/admin"
                      fullWidth
                      variant="contained"
                      color="secondary"
                      startIcon={<LayoutDashboard size={16} />}
                    >
                      Open Admin Console
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Settings Form */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
                <Typography variant="h4" sx={{ fontSize: '1.75rem', mb: 0.75 }}>
                  Account Settings
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Changes saved here immediately update your guest reservation identity across the platform.
                </Typography>

                {saveError && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
                    {saveError}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Stack spacing={2.5}>
                    <TextField
                      fullWidth
                      label="Account Email"
                      value={user.email}
                      disabled
                      helperText="Account email is fixed because reservations are matched by email."
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Mail size={17} color="#7B8890" />
                            </InputAdornment>
                          ),
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      required
                      label="Full Name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, name: '' }));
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

                    <Divider sx={{ my: 1 }} />

                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Change Password (Optional)
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Leave both password fields blank to keep your current password unchanged.
                      </Typography>
                    </Box>

                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="New Password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, password: '', confirmPassword: '' }));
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
                                    aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                                    onClick={() => setShowPassword((p) => !p)}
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
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Confirm New Password"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          disabled={!password}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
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
                                    onClick={() => setShowConfirm((p) => !p)}
                                    edge="end"
                                    size="small"
                                    disabled={!password}
                                  >
                                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </Grid>
                    </Grid>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        size="large"
                        disabled={saving}
                        startIcon={
                          saving ? <CircularProgress size={17} color="inherit" /> : <Save size={17} />
                        }
                      >
                        {saving ? 'Saving Changes...' : 'Save Account Settings'}
                      </Button>
                    </Box>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
