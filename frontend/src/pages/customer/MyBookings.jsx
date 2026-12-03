import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  InputAdornment,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Hash,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import api from '../../api/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { useNotification } from '../../components/common/notificationContext';
import { getHotelImage } from '../../utils/hotelMedia';

function formatDisplayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function nightsBetween(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return Number.isFinite(diff) && diff > 0 ? diff : 0;
}

const STATUS_META = {
  confirmed: {
    label: 'Confirmed · Payment Pending',
    shortLabel: 'Confirmed',
    bg: '#EAF2FA',
    color: '#235789',
    accent: '#235789',
  },
  paid: {
    label: 'Paid & Guaranteed',
    shortLabel: 'Paid',
    bg: '#EAF7F1',
    color: '#1E7E5A',
    accent: '#1E7E5A',
  },
  completed: {
    label: 'Completed Stay',
    shortLabel: 'Completed',
    bg: '#F2EFE9',
    color: '#182228',
    accent: '#9A6C39',
  },
  cancelled: {
    label: 'Cancelled',
    shortLabel: 'Cancelled',
    bg: '#FDECEC',
    color: '#C0392B',
    accent: '#C0392B',
  },
};

const TABS = [
  { value: 'all', label: 'All Stays' },
  { value: 'confirmed', label: 'Awaiting Payment' },
  { value: 'paid', label: 'Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function MyBookings() {
  const { notify } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [payTarget, setPayTarget] = useState(null);
  const [paying, setPaying] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const mounted = useRef(true);

  const fetchMyBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings/my');
      if (!mounted.current) return;
      const data = res?.data?.data ?? res?.data ?? [];
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('fetchMyBookings', err);
      if (mounted.current) {
        setError(
          err.response?.data?.error ||
            'Unable to retrieve your reservations. Please verify your connection and try again.'
        );
        setBookings([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchMyBookings();
    return () => {
      mounted.current = false;
    };
  }, [fetchMyBookings]);

  const countsByStatus = useMemo(() => {
    const counts = { all: bookings.length, confirmed: 0, paid: 0, completed: 0, cancelled: 0 };
    bookings.forEach((b) => {
      const s = (b.status || '').toLowerCase();
      if (Object.hasOwn(counts, s)) counts[s] += 1;
    });
    return counts;
  }, [bookings]);

  const totalConfirmedPaidAmount = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'paid' || b.status === 'completed')
        .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesTab = statusTab === 'all' || (b.status || '').toLowerCase() === statusTab;
      if (!matchesTab) return false;
      if (!q) return true;
      const haystack = [b.hotel_name, b.room_number, b.guest_name, String(b.id)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [bookings, statusTab, searchQuery]);

  const handleConfirmPayment = async () => {
    if (!payTarget) return;
    setPaying(true);
    try {
      await api.post(`/bookings/${payTarget.id}/pay`);
      notify(`Payment completed for Reservation #${payTarget.id}.`, 'success');
      setPayTarget(null);
      await fetchMyBookings();
    } catch (err) {
      const msg = err.response?.data?.error || 'Payment failed. Please try again.';
      notify(msg, 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.put(`/bookings/${cancelTarget.id}/cancel`);
      notify(`Reservation #${cancelTarget.id} has been cancelled.`, 'info');
      setCancelTarget(null);
      await fetchMyBookings();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to cancel reservation.';
      notify(msg, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Box component="main" sx={{ flex: 1, pb: { xs: 7, md: 10 } }}>
      {/* Editorial Header */}
      <Box sx={{ bgcolor: 'primary.main', color: '#FFFFFF', pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 7 } }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'flex-start', md: 'flex-end' },
              justifyContent: 'space-between',
              gap: 3,
              mb: 4,
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: '#E4C196', fontWeight: 700, letterSpacing: '0.16em' }}>
                GUEST ITINERARY & RESERVATIONS
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '2.1rem', md: '3rem' }, color: '#FFFFFF', mt: 0.5 }}>
                My Bookings
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(250,248,245,0.78)', mt: 1, maxWidth: 560 }}>
                Review your upcoming stays, complete pending payments, or manage active reservations.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5}>
              <Button
                component={Link}
                to="/profile"
                variant="outlined"
                startIcon={<User size={16} />}
                sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.32)',
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
                }}
              >
                Account Profile
              </Button>
              <Button
                component={Link}
                to="/hotels"
                variant="contained"
                color="secondary"
                endIcon={<ArrowRight size={16} />}
              >
                Book Another Stay
              </Button>
            </Stack>
          </Box>

          {/* Summary KPI Strip */}
          <Grid container spacing={2}>
            {[
              { label: 'Total Reservations', value: countsByStatus.all, icon: CalendarCheck },
              { label: 'Awaiting Payment', value: countsByStatus.confirmed, icon: Clock },
              { label: 'Paid & Completed', value: countsByStatus.paid + countsByStatus.completed, icon: CheckCircle2 },
              {
                label: 'Total Settled',
                value: `$${totalConfirmedPaidAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                icon: CreditCard,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Grid key={stat.label} size={{ xs: 6, md: 3 }}>
                  <Box
                    sx={{
                      p: 2.25,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.75,
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: 'rgba(200, 155, 103, 0.2)',
                        color: '#E4C196',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(250,248,245,0.72)', display: 'block' }}>
                        {stat.label}
                      </Typography>
                      <Typography variant="h5" className="tabular-nums" sx={{ color: '#FFFFFF', fontWeight: 700 }} noWrap>
                        {stat.value}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        {/* Filter Tabs & Search Bar */}
        <Box
          sx={{
            mb: 4,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            pb: 2,
          }}
        >
          <Tabs
            value={statusTab}
            onChange={(_, val) => setStatusTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Filter bookings by status"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                minHeight: 42,
              },
            }}
          >
            {TABS.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={`${tab.label} (${countsByStatus[tab.value] ?? 0})`}
              />
            ))}
          </Tabs>

          <TextField
            size="small"
            placeholder="Search hotel, room #, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ minWidth: { xs: '100%', md: 280 } }}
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
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 4, borderRadius: 3 }}
            action={
              <Button color="inherit" size="small" onClick={fetchMyBookings}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading ? (
          <Stack spacing={2.5}>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <Grid container>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <Skeleton variant="rectangular" height={190} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 9 }}>
                    <CardContent sx={{ p: 3 }}>
                      <Skeleton width="45%" height={32} />
                      <Skeleton width="30%" height={20} sx={{ mt: 1 }} />
                      <Skeleton width="70%" height={20} sx={{ mt: 2 }} />
                      <Skeleton width={200} height={38} sx={{ mt: 2.5 }} />
                    </CardContent>
                  </Grid>
                </Grid>
              </Card>
            ))}
          </Stack>
        ) : filteredBookings.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 9,
              px: 3,
              borderRadius: 4,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <CalendarCheck size={44} color="#9A6C39" style={{ margin: '0 auto 14px' }} />
            <Typography variant="h4" sx={{ mb: 1 }}>
              {bookings.length === 0 ? 'No Reservations Yet' : 'No Matching Reservations'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 460, mx: 'auto', mb: 3 }}>
              {bookings.length === 0
                ? 'When you book a hotel room, your upcoming itineraries, payment status, and check-in dates will appear here.'
                : 'No reservations match your active tab or search keywords.'}
            </Typography>
            {bookings.length === 0 ? (
              <Button component={Link} to="/hotels" variant="contained" color="primary" endIcon={<ArrowRight size={16} />}>
                Explore Properties
              </Button>
            ) : (
              <Button
                variant="outlined"
                onClick={() => {
                  setStatusTab('all');
                  setSearchQuery('');
                }}
              >
                Show All Reservations
              </Button>
            )}
          </Box>
        ) : (
          <Stack spacing={3}>
            {filteredBookings.map((booking, idx) => {
              const statusKey = (booking.status || 'confirmed').toLowerCase();
              const meta = STATUS_META[statusKey] || STATUS_META.confirmed;
              const stayNights = nightsBetween(booking.check_in, booking.check_out);

              return (
                <Card
                  key={booking.id}
                  className="reveal-up"
                  sx={{
                    overflow: 'hidden',
                    borderLeft: `4px solid ${meta.accent}`,
                    animationDelay: `${idx * 45}ms`,
                    transition: 'box-shadow 220ms var(--ease-editorial)',
                    '&:hover': {
                      boxShadow: '0 14px 32px rgba(19, 38, 47, 0.08)',
                    },
                  }}
                >
                  <Grid container>
                    {/* Thumbnail */}
                    <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                      <Box sx={{ position: 'relative', height: { xs: 180, sm: '100%' }, minHeight: { sm: 210 }, bgcolor: 'var(--color-limestone)' }}>
                        <Box
                          component="img"
                          src={getHotelImage({ name: booking.hotel_name }, idx)}
                          alt={booking.hotel_name || 'Reserved Hotel'}
                          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                        <Chip
                          size="small"
                          icon={<Hash size={12} color="#13262F" />}
                          label={`Booking ${booking.id}`}
                          sx={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            bgcolor: 'rgba(255,255,255,0.92)',
                            color: 'primary.main',
                            fontWeight: 700,
                          }}
                        />
                      </Box>
                    </Grid>

                    {/* Details */}
                    <Grid size={{ xs: 12, sm: 8, md: 9 }}>
                      <CardContent sx={{ p: { xs: 2.5, md: 3.5 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 1.5,
                            mb: 2,
                          }}
                        >
                          <Box>
                            <Typography variant="h4" sx={{ fontSize: '1.6rem', mb: 0.4 }}>
                              {booking.hotel_name || 'Hotel Reservation'}
                            </Typography>
                            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap color="text.secondary">
                              <Stack direction="row" spacing={0.6} alignItems="center">
                                <BedDouble size={15} color="#9A6C39" />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  Room {booking.room_number}
                                </Typography>
                              </Stack>
                              <Stack direction="row" spacing={0.6} alignItems="center">
                                <Calendar size={15} color="#9A6C39" />
                                <Typography variant="body2">
                                  {formatDisplayDate(booking.check_in)} → {formatDisplayDate(booking.check_out)}
                                  {stayNights > 0 ? ` (${stayNights} ${stayNights === 1 ? 'night' : 'nights'})` : ''}
                                </Typography>
                              </Stack>
                            </Stack>
                          </Box>

                          <Chip
                            size="small"
                            label={meta.label}
                            sx={{
                              bgcolor: meta.bg,
                              color: meta.color,
                              fontWeight: 700,
                              px: 0.75,
                            }}
                          />
                        </Box>

                        <Grid container spacing={2} sx={{ mb: 2.5 }}>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                              <User size={14} color="#9A6C39" />
                              <Typography variant="body2" noWrap>
                                {booking.guest_name}
                              </Typography>
                            </Stack>
                          </Grid>
                          <Grid size={{ xs: 12, sm: 5 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                              <Mail size={14} color="#9A6C39" />
                              <Typography variant="body2" noWrap>
                                {booking.guest_email}
                              </Typography>
                            </Stack>
                          </Grid>
                          {booking.guest_phone && (
                            <Grid size={{ xs: 12, sm: 3 }}>
                              <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                                <Phone size={14} color="#9A6C39" />
                                <Typography variant="body2" noWrap>
                                  {booking.guest_phone}
                                </Typography>
                              </Stack>
                            </Grid>
                          )}
                        </Grid>

                        <Divider sx={{ mb: 2, mt: 'auto' }} />

                        <Box
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                          }}
                        >
                          <Box>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Total Reservation Amount
                            </Typography>
                            <Typography variant="h4" className="tabular-nums" sx={{ color: 'primary.main', lineHeight: 1.15 }}>
                              ${Number(booking.total_price || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                            {statusKey === 'confirmed' && (
                              <>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  startIcon={<XCircle size={16} />}
                                  onClick={() => setCancelTarget(booking)}
                                >
                                  Cancel Stay
                                </Button>
                                <Button
                                  variant="contained"
                                  color="secondary"
                                  startIcon={<CreditCard size={16} />}
                                  onClick={() => setPayTarget(booking)}
                                >
                                  Complete Payment
                                </Button>
                              </>
                            )}
                            {statusKey === 'paid' && (
                              <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'success.main' }}>
                                <ShieldCheck size={18} />
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  Paid & Ready for Check-in
                                </Typography>
                              </Stack>
                            )}
                            {statusKey === 'completed' && (
                              <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary' }}>
                                <CheckCircle2 size={18} />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  Stay Completed
                                </Typography>
                              </Stack>
                            )}
                            {statusKey === 'cancelled' && (
                              <Typography variant="body2" color="error.main" sx={{ fontWeight: 600 }}>
                                Reservation Cancelled
                              </Typography>
                            )}
                          </Stack>
                        </Box>
                      </CardContent>
                    </Grid>
                  </Grid>
                </Card>
              );
            })}
          </Stack>
        )}
      </Container>

      {/* Payment Confirmation Dialog */}
      <Dialog
        open={Boolean(payTarget)}
        onClose={paying ? undefined : () => setPayTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', pb: 1 }}>
          Complete Payment
        </DialogTitle>
        <DialogContent>
          {payTarget && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                Confirm payment for Reservation <strong>#{payTarget.id}</strong> at{' '}
                <strong>{payTarget.hotel_name}</strong>.
              </Typography>
              <Box
                sx={{
                  p: 2.25,
                  borderRadius: 3,
                  bgcolor: 'var(--color-limestone)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Room {payTarget.room_number}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                  {formatDisplayDate(payTarget.check_in)} → {formatDisplayDate(payTarget.check_out)}
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <Typography variant="body2" color="text.secondary">
                    Amount Due
                  </Typography>
                  <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    ${Number(payTarget.total_price || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
          <Button variant="outlined" onClick={() => setPayTarget(null)} disabled={paying}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<CreditCard size={16} />}
            onClick={handleConfirmPayment}
            disabled={paying}
          >
            {paying ? 'Processing...' : 'Confirm & Pay'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Reservation?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel Reservation #${cancelTarget.id} at ${cancelTarget.hotel_name} (Room ${cancelTarget.room_number})? This will release the room back to available inventory.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Reservation"
        confirmColor="error"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </Box>
  );
}
