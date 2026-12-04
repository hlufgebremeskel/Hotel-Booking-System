import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Users as UsersIcon,
} from 'lucide-react';
import api from '../../api/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotification } from '../../components/common/notificationContext';

function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return String(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Users() {
  const { notify } = useNotification();
  const currentEmail = (localStorage.getItem('email') || '').toLowerCase();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'customer', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const mounted = useRef(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/auth/users');
      if (!mounted.current) return;
      const data = res?.data?.data ?? res?.data ?? [];
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchUsers', err);
      if (mounted.current) {
        setError('Unable to load user directory. Please verify your connection.');
        setUsers([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchUsers();
    return () => {
      mounted.current = false;
    };
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const role = (u.role || 'customer').toLowerCase();
      if (roleFilter !== 'all' && role !== roleFilter) return false;
      if (!q) return true;
      const haystack = [u.name, u.email, u.role, String(u.id)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [users, searchQuery, roleFilter]);

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'customer',
      password: '',
    });
    setShowPassword(false);
    setFormErrors({});
    setEditOpen(true);
  };

  const closeEditModal = () => {
    if (saving) return;
    setEditOpen(false);
    setEditingUser(null);
    setFormErrors({});
  };

  const validateEdit = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.email.trim()) errs.email = 'Email address is required.';
    else if (!EMAIL_REGEX.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.password && form.password.length < 6) {
      errs.password = 'New password must be at least 6 characters.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editingUser || !validateEdit()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };
      if (form.password) payload.password = form.password;

      await api.put(`/auth/users/${editingUser.id}`, payload);
      notify(`Updated user "${payload.name}" successfully.`, 'success');
      setEditOpen(false);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to update user account.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/auth/users/${deleteTarget.id}`);
      notify(`Deleted account "${deleteTarget.name}".`, 'info');
      setDeleteTarget(null);
      await fetchUsers();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to delete user.', 'error');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.15rem' } }}>
          Manage Users
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Review registered guest and administrator accounts, edit roles, or remove inactive accounts.
        </Typography>
      </Box>

      {/* Toolbar */}
      <Card sx={{ p: 2.25, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            size="small"
            placeholder="Search by name, email, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} color="#9A6C39" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <TextField
            select
            size="small"
            label="Role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All Roles ({users.length})</MenuItem>
            <MenuItem value="customer">Customer</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>
        </Stack>
      </Card>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchUsers}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Users Table */}
      <Card sx={{ overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ p: 3 }}>
            <Skeleton variant="rounded" height={260} />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Account</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 7 }}>
                      <UsersIcon size={34} color="#9A6C39" style={{ margin: '0 auto 10px' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {users.length === 0 ? 'No Registered Users' : 'No Users Match Filter'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Try clearing your search query or selecting All Roles.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = Boolean(currentEmail) && (u.email || '').toLowerCase() === currentEmail;
                    const isAdminRole = (u.role || '').toLowerCase() === 'admin';
                    return (
                      <TableRow key={u.id} hover>
                        <TableCell>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                            #{u.id}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              sx={{
                                width: 34,
                                height: 34,
                                bgcolor: isAdminRole ? 'secondary.main' : 'primary.main',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                              }}
                            >
                              {(u.name || 'U').charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                  {u.name}
                                </Typography>
                                {isSelf && (
                                  <Chip size="small" label="You" sx={{ height: 20, fontSize: '0.68rem', bgcolor: 'var(--color-brass-100)', color: 'secondary.dark' }} />
                                )}
                              </Stack>
                              <Typography variant="caption" color="text.secondary">
                                {u.email}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            icon={isAdminRole ? <ShieldCheck size={12} /> : <User size={12} />}
                            label={u.role || 'customer'}
                            sx={{
                              textTransform: 'capitalize',
                              bgcolor: isAdminRole ? '#FEF3C7' : '#EAF2FA',
                              color: isAdminRole ? '#B45309' : '#235789',
                              fontWeight: 700,
                              fontSize: '0.73rem',
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" className="tabular-nums">
                            {formatDate(u.created_at)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Edit account">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => openEditModal(u)}
                                aria-label={`Edit user ${u.name}`}
                              >
                                <Pencil size={16} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={isSelf ? 'Cannot delete active signed-in admin' : 'Delete account'}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="error"
                                  disabled={isSelf}
                                  onClick={() => setDeleteTarget(u)}
                                  aria-label={`Delete user ${u.name}`}
                                >
                                  <Trash2 size={16} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Edit User Modal */}
      <Dialog open={editOpen} onClose={closeEditModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', pb: 1 }}>
          Edit Account
        </DialogTitle>
        <Box component="form" onSubmit={handleSaveUser} noValidate>
          <DialogContent>
            <Stack spacing={2.25} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                label="Full Name"
                value={form.name}
                onChange={(e) => {
                  setForm((s) => ({ ...s, name: e.target.value }));
                  setFormErrors((errs) => ({ ...errs, name: '' }));
                }}
                error={Boolean(formErrors.name)}
                helperText={formErrors.name || ''}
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
                value={form.email}
                onChange={(e) => {
                  setForm((s) => ({ ...s, email: e.target.value }));
                  setFormErrors((errs) => ({ ...errs, email: '' }));
                }}
                error={Boolean(formErrors.email)}
                helperText={formErrors.email || ''}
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
                select
                fullWidth
                label="Account Role"
                value={form.role}
                onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))}
              >
                <MenuItem value="customer">Customer</MenuItem>
                <MenuItem value="admin">Administrator</MenuItem>
              </TextField>

              <TextField
                fullWidth
                label="Reset Password (Optional)"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => {
                  setForm((s) => ({ ...s, password: e.target.value }));
                  setFormErrors((errs) => ({ ...errs, password: '' }));
                }}
                error={Boolean(formErrors.password)}
                helperText={formErrors.password || 'Leave blank to keep existing password'}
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
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
            <Button variant="outlined" onClick={closeEditModal} disabled={saving}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {saving ? 'Updating...' : 'Update User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete User Account?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (${deleteTarget.email})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Account"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
