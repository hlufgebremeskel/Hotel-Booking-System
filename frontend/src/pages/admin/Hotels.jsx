import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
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
  Building2,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api from '../../api/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotification } from '../../components/common/notificationContext';

const INITIAL_FORM = { name: '', city: '', address: '', description: '' };

export default function Hotels() {
  const { notify } = useNotification();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const mounted = useRef(true);

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/hotels');
      if (!mounted.current) return;
      const data = res?.data?.data ?? res?.data ?? [];
      setHotels(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchHotels', err);
      if (mounted.current) {
        setError('Unable to load hotel properties. Please verify your connection.');
        setHotels([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchHotels();
    return () => {
      mounted.current = false;
    };
  }, [fetchHotels]);

  const cities = useMemo(
    () => [...new Set(hotels.map((h) => (h.city || '').trim()).filter(Boolean))].sort(),
    [hotels]
  );

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotels.filter((h) => {
      if (cityFilter !== 'all' && (h.city || '').toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const haystack = [h.name, h.city, h.address, h.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [hotels, searchQuery, cityFilter]);

  const openCreateModal = () => {
    setEditingHotel(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (hotel) => {
    setEditingHotel(hotel);
    setForm({
      name: hotel.name || '',
      city: hotel.city || hotel.location || '',
      address: hotel.address || '',
      description: hotel.description || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const closeFormModal = () => {
    if (submitting) return;
    setFormOpen(false);
    setEditingHotel(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Hotel name is required.';
    if (!form.city.trim()) errs.city = 'City is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        description: form.description.trim(),
      };

      if (editingHotel) {
        await api.put(`/hotels/${editingHotel.id}`, payload);
        notify(`Updated "${payload.name}" successfully.`, 'success');
      } else {
        await api.post('/hotels', payload);
        notify(`Created "${payload.name}" successfully.`, 'success');
      }

      setFormOpen(false);
      setEditingHotel(null);
      setForm(INITIAL_FORM);
      await fetchHotels();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save hotel.';
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/hotels/${deleteTarget.id}`);
      notify(`Deleted "${deleteTarget.name}".`, 'info');
      setDeleteTarget(null);
      await fetchHotels();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to delete hotel.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      {/* Header & Controls */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.15rem' } }}>
            Manage Hotels
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
            Add properties, maintain street addresses and city listings, or update hotel descriptions.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<Plus size={17} />}
          onClick={openCreateModal}
        >
          Add Property
        </Button>
      </Box>

      {/* Filter Toolbar */}
      <Card sx={{ p: 2.25, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField
            size="small"
            placeholder="Search hotel name, city, address..."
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
            label="City"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All Cities ({hotels.length})</MenuItem>
            {cities.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Card>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchHotels}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Hotels Table */}
      <Card sx={{ overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ p: 3 }}>
            <Skeleton variant="rounded" height={240} />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Property Name</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredHotels.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 7 }}>
                      <Building2 size={34} color="#9A6C39" style={{ margin: '0 auto 10px' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {hotels.length === 0 ? 'No Hotels Listed Yet' : 'No Matching Hotels Found'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {hotels.length === 0
                          ? 'Click "Add Property" to create your first hotel listing.'
                          : 'Try adjusting your search or city filter.'}
                      </Typography>
                      {hotels.length === 0 && (
                        <Button variant="contained" size="small" startIcon={<Plus size={15} />} onClick={openCreateModal}>
                          Add Property
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredHotels.map((hotel) => (
                    <TableRow key={hotel.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {hotel.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ID #{hotel.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          icon={<MapPin size={12} />}
                          label={hotel.city ?? hotel.location ?? '—'}
                          sx={{ bgcolor: 'var(--color-limestone)', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {hotel.address || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 340 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {hotel.description || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Preview public page">
                            <IconButton
                              size="small"
                              component={Link}
                              to={`/hotel/${hotel.id}`}
                              aria-label={`Preview ${hotel.name}`}
                            >
                              <ExternalLink size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit hotel">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => openEditModal(hotel)}
                              aria-label={`Edit ${hotel.name}`}
                            >
                              <Pencil size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete hotel">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget(hotel)}
                              aria-label={`Delete ${hotel.name}`}
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Add / Edit Hotel Modal */}
      <Dialog open={formOpen} onClose={closeFormModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', pb: 1 }}>
          {editingHotel ? 'Edit Property' : 'Add New Property'}
        </DialogTitle>
        <Box component="form" onSubmit={handleSave} noValidate>
          <DialogContent>
            <Stack spacing={2.25} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                label="Hotel Name"
                value={form.name}
                onChange={(e) => {
                  setForm((s) => ({ ...s, name: e.target.value }));
                  setFormErrors((errs) => ({ ...errs, name: '' }));
                }}
                error={Boolean(formErrors.name)}
                helperText={formErrors.name || ''}
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  fullWidth
                  required
                  label="City"
                  value={form.city}
                  onChange={(e) => {
                    setForm((s) => ({ ...s, city: e.target.value }));
                    setFormErrors((errs) => ({ ...errs, city: '' }));
                  }}
                  error={Boolean(formErrors.city)}
                  helperText={formErrors.city || ''}
                />
                <TextField
                  fullWidth
                  label="Street Address"
                  placeholder="e.g. 420 Harbor Boulevard"
                  value={form.address}
                  onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))}
                />
              </Stack>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                placeholder="Describe property highlights, surroundings, and guest appeal..."
                value={form.description}
                onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
            <Button variant="outlined" onClick={closeFormModal} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {submitting ? 'Saving...' : editingHotel ? 'Save Changes' : 'Create Property'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Property?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}"? Associated rooms or reservations may be affected.`
            : ''
        }
        confirmLabel="Delete Property"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
