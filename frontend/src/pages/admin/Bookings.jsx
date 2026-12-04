import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  LogOut,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import api from '../../api/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotification } from '../../components/common/notificationContext';

function formatShortDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const BOOKING_STATUS_META = {
  confirmed: { label: 'Confirmed', bg: '#EAF2FA', color: '#235789' },
  paid: { label: 'Paid', bg: '#EAF7F1', color: '#1E7E5A' },
  completed: { label: 'Completed', bg: '#F2EFE9', color: '#182228' },
  cancelled: { label: 'Cancelled', bg: '#FDECEC', color: '#C0392B' },
};

const TABS = [
  { value: 'all', label: 'All Bookings' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'paid', label: 'Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Bookings() {
  const { notify } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [busyId, setBusyId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    booking: null,
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const mounted = useRef(true);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings');
      if (!mounted.current) return;
      const data = res?.data?.data ?? res?.data ?? [];
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchBookings', err);
      if (mounted.current) {
        setError('Unable to load reservations. Please verify your connection.');
        setBookings([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchBookings();
    return () => {
      mounted.current = false;
    };
  }, [fetchBookings]);

  const counts = useMemo(() => {
    const map = { all: bookings.length, confirmed: 0, paid: 0, completed: 0, cancelled: 0 };
    bookings.forEach((b) => {
      const s = (b.status || '').toLowerCase();
      if (Object.hasOwn(map, s)) map[s] += 1;
    });
    return map;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...bookings]
      .sort((a, b) => Number(b.id) - Number(a.id))
      .filter((b) => {
        if (statusTab !== 'all' && (b.status || '').toLowerCase() !== statusTab) return false;
        if (!q) return true;
        const haystack = [
          b.hotel_name,
          b.room_number,
          b.guest_name,
          b.guest_email,
          String(b.id),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [bookings, statusTab, searchQuery]);

  const handleMarkPaid = async (booking) => {
    setBusyId(booking.id);
    try {
      await api.put(`/bookings/${booking.id}`, { status: 'paid' });
      notify(`Reservation #${booking.id} marked as paid.`, 'success');
      await fetchBookings();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to mark reservation as paid.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckout = async (booking) => {
    setBusyId(booking.id);
    try {
      await api.put(`/bookings/${booking.id}/checkout`);
      notify(`Reservation #${booking.id} checked out and room released.`, 'success');
      await fetchBookings();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to complete checkout.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openConfirm = (type, booking) => {
    setConfirmState({ open: true, type, booking });
  };

  const closeConfirm = () => {
    if (confirmLoading) return;
    setConfirmState({ open: false, type: null, booking: null });
  };

  const executeConfirmedAction = async () => {
    const { type, booking } = confirmState;
    if (!booking) return;

    setConfirmLoading(true);
    try {
      if (type === 'cancel') {
        await api.put(`/bookings/${booking.id}`, { status: 'cancelled' });
        notify(`Reservation #${booking.id} cancelled and room released.`, 'info');
      } else if (type === 'delete') {
        await api.delete(`/bookings/${booking.id}`);
        notify(`Reservation #${booking.id} deleted permanently.`, 'info');
      }
      setConfirmState({ open: false, type: null, booking: null });
      await fetchBookings();
    } catch (err) {
      notify(err.response?.data?.error || 'Operation failed.', 'error');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.15rem' } }}>
          Manage Bookings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Track reservations, process payments or front-desk checkouts, and manage cancellations.
        </Typography>
      </Box>

      {/* Filter Tabs & Search */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2}
          alignItems={{ lg: 'center' }}
          justifyContent="space-between"
        >
          <Tabs
            value={statusTab}
            onChange={(_, val) => setStatusTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Filter reservations by status"
            sx={{
              '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 40 },
            }}
          >
            {TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={`${t.label} (${counts[t.value] ?? 0})`} />
            ))}
          </Tabs>

          <TextField
            size="small"
            placeholder="Search guest, hotel, room #, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ minWidth: { xs: '100%', lg: 280 } }}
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
        </Stack>
      </Card>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchBookings}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Bookings Table */}
      <Card sx={{ overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ p: 3 }}>
            <Skeleton variant="rounded" height={280} />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Property & Room</TableCell>
                  <TableCell>Guest</TableCell>
                  <TableCell>Check-in → Check-out</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                      <CalendarCheck size={34} color="#9A6C39" style={{ margin: '0 auto 10px' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {bookings.length === 0 ? 'No Bookings Recorded Yet' : 'No Matching Reservations'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {bookings.length === 0
                          ? 'Guest reservations will appear here once booked.'
                          : 'Try selecting a different status tab or clearing your search query.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => {
                    const statusKey = (booking.status || 'confirmed').toLowerCase();
                    const badge = BOOKING_STATUS_META[statusKey] || BOOKING_STATUS_META.confirmed;
                    const isBusy = busyId === booking.id;
                    const canCheckout = statusKey === 'confirmed' || statusKey === 'paid';
                    const canCancel = statusKey === 'confirmed' || statusKey === 'paid';

                    return (
                      <TableRow key={booking.id} hover>
                        <TableCell>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                            #{booking.id}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {booking.hotel_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Room {booking.room_number}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {booking.guest_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {booking.guest_email}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" className="tabular-nums">
                            {formatShortDate(booking.check_in)} → {formatShortDate(booking.check_out)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 700 }}>
                            ${Number(booking.total_price || 0).toFixed(2)}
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
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
                            {statusKey === 'confirmed' && (
                              <Tooltip title="Mark as paid">
                                <span>
                                  <IconButton
                                    size="small"
                                    color="success"
                                    disabled={isBusy}
                                    onClick={() => handleMarkPaid(booking)}
                                    aria-label={`Mark booking ${booking.id} paid`}
                                  >
                                    <CreditCard size={16} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                            {canCheckout && (
                              <Tooltip title="Complete stay (checkout & free room)">
                                <span>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    color="primary"
                                    disabled={isBusy}
                                    startIcon={<LogOut size={14} />}
                                    onClick={() => handleCheckout(booking)}
                                    sx={{ py: 0.4, px: 1.25, fontSize: '0.76rem' }}
                                  >
                                    Checkout
                                  </Button>
                                </span>
                              </Tooltip>
                            )}
                            {canCancel && (
                              <Tooltip title="Cancel reservation">
                                <span>
                                  <IconButton
                                    size="small"
                                    color="warning"
                                    disabled={isBusy}
                                    onClick={() => openConfirm('cancel', booking)}
                                    aria-label={`Cancel booking ${booking.id}`}
                                  >
                                    <XCircle size={16} />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                            {statusKey === 'completed' && (
                              <Tooltip title="Completed">
                                <Box sx={{ color: 'success.main', px: 0.75, display: 'inline-flex' }}>
                                  <CheckCircle2 size={16} />
                                </Box>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete booking record">
                              <span>
                                <IconButton
                                  size="small"
                                  color="error"
                                  disabled={isBusy}
                                  onClick={() => openConfirm('delete', booking)}
                                  aria-label={`Delete booking ${booking.id}`}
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

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.type === 'delete' ? 'Delete Booking Record?' : 'Cancel Reservation?'}
        description={
          confirmState.booking
            ? confirmState.type === 'delete'
              ? `Permanently delete Reservation #${confirmState.booking.id} for ${confirmState.booking.guest_name}? Room ${confirmState.booking.room_number} will be marked available.`
              : `Cancel Reservation #${confirmState.booking.id} for ${confirmState.booking.guest_name}? Room ${confirmState.booking.room_number} will be released back to available status.`
            : ''
        }
        confirmLabel={confirmState.type === 'delete' ? 'Delete Booking' : 'Cancel Booking'}
        confirmColor="error"
        loading={confirmLoading}
        onConfirm={executeConfirmedAction}
        onCancel={closeConfirm}
      />
    </Box>
  );
}
