import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  BedDouble,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import api from '../../api/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotification } from '../../components/common/notificationContext';

const INITIAL_FORM = {
  hotel_id: '',
  number: '',
  type: '',
  capacity: 2,
  price: '',
  status: 'available',
};

const ROOM_STATUS_BADGE = {
  available: { label: 'Available', bg: '#EAF7F1', color: '#1E7E5A' },
  occupied: { label: 'Occupied', bg: '#FEF3C7', color: '#B45309' },
  maintenance: { label: 'Maintenance', bg: '#FDECEC', color: '#C0392B' },
};

export default function Rooms() {
  const { notify } = useNotification();
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [hotelFilter, setHotelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const mounted = useRef(true);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [hotelsRes, roomsRes] = await Promise.all([
        api.get('/hotels'),
        api.get('/rooms'),
      ]);
      if (!mounted.current) return;
      const h = hotelsRes?.data?.data ?? hotelsRes?.data ?? [];
      const r = roomsRes?.data?.data ?? roomsRes?.data ?? [];
      setHotels(Array.isArray(h) ? h : []);
      setRooms(Array.isArray(r) ? r : []);
    } catch (err) {
      console.error('fetch rooms/hotels', err);
      if (mounted.current) {
        setError('Unable to load room inventory. Please verify your connection.');
        setHotels([]);
        setRooms([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchInventory();
    return () => {
      mounted.current = false;
    };
  }, [fetchInventory]);

  const hotelNameMap = useMemo(() => {
    const map = new Map();
    hotels.forEach((h) => map.set(Number(h.id), h.name));
    return map;
  }, [hotels]);

  const enrichedRooms = useMemo(
    () =>
      rooms.map((r) => ({
        ...r,
        resolvedHotelName: r.hotel_name || hotelNameMap.get(Number(r.hotel_id)) || `Hotel #${r.hotel_id}`,
      })),
    [rooms, hotelNameMap]
  );

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedRooms.filter((r) => {
      if (hotelFilter !== 'all' && Number(r.hotel_id) !== Number(hotelFilter)) return false;
      if (statusFilter !== 'all' && (r.status || 'available') !== statusFilter) return false;
      if (!q) return true;
      const haystack = [r.resolvedHotelName, r.number, r.type, r.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [enrichedRooms, hotelFilter, statusFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setForm({
      hotel_id: room.hotel_id ?? '',
      number: room.number ?? '',
      type: room.type ?? '',
      capacity: room.capacity ?? 1,
      price: room.price ?? '',
      status: room.status || 'available',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const closeFormModal = () => {
    if (submitting) return;
    setFormOpen(false);
    setEditingRoom(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const validateForm = () => {
    const errs = {};
    if (!form.hotel_id) errs.hotel_id = 'Please assign a hotel.';
    if (!String(form.number).trim()) errs.number = 'Room number is required.';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Enter a valid nightly rate greater than 0.';
    if (!form.capacity || Number(form.capacity) < 1) errs.capacity = 'Minimum capacity is 1 guest.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        hotel_id: Number(form.hotel_id),
        number: String(form.number).trim(),
        type: form.type.trim() || 'Standard',
        capacity: Number(form.capacity),
        price: parseFloat(form.price),
        status: form.status || 'available',
      };

      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, payload);
        notify(`Updated Room ${payload.number}.`, 'success');
      } else {
        await api.post('/rooms', payload);
        notify(`Created Room ${payload.number}.`, 'success');
      }

      setFormOpen(false);
      setEditingRoom(null);
      setForm(INITIAL_FORM);
      await fetchInventory();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to save room.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/rooms/${deleteTarget.id}`);
      notify(`Deleted Room ${deleteTarget.number}.`, 'info');
      setDeleteTarget(null);
      await fetchInventory();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to delete room.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      {/* Header */}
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
            Manage Rooms
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
            Control room inventory, categories, nightly pricing, guest capacities, and live status.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="secondary"
          startIcon={<Plus size={17} />}
          onClick={openCreateModal}
        >
          Add Room
        </Button>
      </Box>

      {/* Filter Toolbar */}
      <Card sx={{ p: 2.25, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            size="small"
            placeholder="Search room #, type, or hotel..."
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
            label="Property"
            value={hotelFilter}
            onChange={(e) => setHotelFilter(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="all">All Hotels ({rooms.length})</MenuItem>
            {hotels.map((h) => (
              <MenuItem key={h.id} value={h.id}>
                {h.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            <MenuItem value="available">Available</MenuItem>
            <MenuItem value="occupied">Occupied</MenuItem>
            <MenuItem value="maintenance">Maintenance</MenuItem>
          </TextField>
        </Stack>
      </Card>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchInventory}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Rooms Table */}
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
                  <TableCell>Hotel</TableCell>
                  <TableCell>Room #</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Capacity</TableCell>
                  <TableCell>Rate / Night</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRooms.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                      <BedDouble size={34} color="#9A6C39" style={{ margin: '0 auto 10px' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {rooms.length === 0 ? 'No Rooms Configured Yet' : 'No Rooms Match Filters'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {rooms.length === 0
                          ? 'Add rooms to your properties to make them bookable.'
                          : 'Try adjusting your hotel, status, or search filters.'}
                      </Typography>
                      {rooms.length === 0 && (
                        <Button variant="contained" size="small" startIcon={<Plus size={15} />} onClick={openCreateModal}>
                          Add Room
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRooms.map((room) => {
                    const badge = ROOM_STATUS_BADGE[room.status] || ROOM_STATUS_BADGE.available;
                    return (
                      <TableRow key={room.id} hover>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {room.resolvedHotelName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }} className="tabular-nums">
                            Room {room.number}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{room.type || 'Standard'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.6} alignItems="center">
                            <Users size={14} color="#53616A" />
                            <Typography variant="body2" className="tabular-nums">
                              {room.capacity}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                            ${Number(room.price || 0).toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={badge.label}
                            sx={{ bgcolor: badge.bg, color: badge.color, fontWeight: 700, fontSize: '0.73rem' }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Edit room">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => openEditModal(room)}
                                aria-label={`Edit room ${room.number}`}
                              >
                                <Pencil size={16} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete room">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleteTarget(room)}
                                aria-label={`Delete room ${room.number}`}
                              >
                                <Trash2 size={16} />
                              </IconButton>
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

      {/* Add / Edit Room Modal */}
      <Dialog open={formOpen} onClose={closeFormModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', pb: 1 }}>
          {editingRoom ? `Edit Room ${editingRoom.number}` : 'Add New Room'}
        </DialogTitle>
        <Box component="form" onSubmit={handleSave} noValidate>
          <DialogContent>
            <Stack spacing={2.25} sx={{ pt: 1 }}>
              <TextField
                select
                fullWidth
                required
                label="Hotel Property"
                value={form.hotel_id}
                onChange={(e) => {
                  setForm((s) => ({ ...s, hotel_id: e.target.value }));
                  setFormErrors((errs) => ({ ...errs, hotel_id: '' }));
                }}
                error={Boolean(formErrors.hotel_id)}
                helperText={formErrors.hotel_id || ''}
              >
                <MenuItem value="">Select a property</MenuItem>
                {hotels.map((h) => (
                  <MenuItem key={h.id} value={h.id}>
                    {h.name}
                  </MenuItem>
                ))}
              </TextField>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  fullWidth
                  required
                  label="Room Number"
                  placeholder="e.g. 204"
                  value={form.number}
                  onChange={(e) => {
                    setForm((s) => ({ ...s, number: e.target.value }));
                    setFormErrors((errs) => ({ ...errs, number: '' }));
                  }}
                  error={Boolean(formErrors.number)}
                  helperText={formErrors.number || ''}
                />
                <TextField
                  fullWidth
                  label="Room Type"
                  placeholder="e.g. Deluxe, Suite, Single"
                  value={form.type}
                  onChange={(e) => setForm((s) => ({ ...s, type: e.target.value }))}
                />
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  fullWidth
                  required
                  label="Guest Capacity"
                  type="number"
                  slotProps={{ htmlInput: { min: 1 } }}
                  value={form.capacity}
                  onChange={(e) => {
                    setForm((s) => ({ ...s, capacity: e.target.value }));
                    setFormErrors((errs) => ({ ...errs, capacity: '' }));
                  }}
                  error={Boolean(formErrors.capacity)}
                  helperText={formErrors.capacity || ''}
                />
                <TextField
                  fullWidth
                  required
                  label="Nightly Rate ($)"
                  type="number"
                  slotProps={{ htmlInput: { min: 1, step: '0.01' } }}
                  value={form.price}
                  onChange={(e) => {
                    setForm((s) => ({ ...s, price: e.target.value }));
                    setFormErrors((errs) => ({ ...errs, price: '' }));
                  }}
                  error={Boolean(formErrors.price)}
                  helperText={formErrors.price || ''}
                />
              </Stack>

              <TextField
                select
                fullWidth
                label="Availability Status"
                value={form.status}
                onChange={(e) => setForm((s) => ({ ...s, status: e.target.value }))}
              >
                <MenuItem value="available">Available</MenuItem>
                <MenuItem value="occupied">Occupied</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
              </TextField>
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
              {submitting ? 'Saving...' : editingRoom ? 'Save Changes' : 'Create Room'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Room?"
        description={
          deleteTarget
            ? `Are you sure you want to delete Room ${deleteTarget.number} (${deleteTarget.resolvedHotelName})?`
            : ''
        }
        confirmLabel="Delete Room"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
