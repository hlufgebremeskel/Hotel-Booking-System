import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  InputAdornment,
  Skeleton,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Hash,
  Home,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import api from '../../api/api';
import { useNotification } from '../../components/common/notificationContext';
import { getRoomImage } from '../../utils/hotelMedia';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function getTomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function nightsBetween(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return Number.isFinite(diff) && diff > 0 ? diff : 0;
}

const BOOKING_STEPS = ['Room & Dates', 'Guest Details', 'Confirmation'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Booking() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();

  const passedState = location.state || {};
  const accountEmail = (localStorage.getItem('email') || '').trim();

  const [form, setForm] = useState(() => ({
    guest_name: localStorage.getItem('name') || '',
    guest_email: localStorage.getItem('email') || '',
    guest_phone: '',
    check_in: passedState.checkIn || getTodayIso(),
    check_out: passedState.checkOut || getTomorrowIso(),
  }));

  const [room, setRoom] = useState(null);
  const [hotel, setHotel] = useState(() =>
    passedState.hotelName
      ? { id: null, name: passedState.hotelName, city: passedState.hotelCity || '' }
      : null
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);
  const mounted = useRef(true);

  const loadBookingContext = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const roomRes = await api.get(`/rooms/${roomId}`);
      if (!mounted.current) return;
      const roomData = roomRes?.data?.data ?? roomRes?.data ?? null;
      setRoom(roomData);

      const hotelPromise = roomData?.hotel_id
        ? api.get(`/hotels/${roomData.hotel_id}`).catch(() => null)
        : Promise.resolve(null);

      const needProfileFallback = !localStorage.getItem('email') || !localStorage.getItem('name');
      const profilePromise =
        needProfileFallback && localStorage.getItem('token')
          ? api.get('/auth/me').catch(() => null)
          : Promise.resolve(null);

      const [hotelRes, profileRes] = await Promise.all([hotelPromise, profilePromise]);
      if (!mounted.current) return;

      const hotelData = hotelRes?.data?.data ?? hotelRes?.data ?? null;
      if (hotelData) {
        setHotel(hotelData);
      }

      const profileData = profileRes?.data?.data ?? profileRes?.data ?? null;
      if (profileData) {
        setForm((prev) => ({
          ...prev,
          guest_name: prev.guest_name || profileData.name || '',
          guest_email: prev.guest_email || profileData.email || '',
        }));
      }
    } catch (err) {
      console.error('fetch room for booking:', err);
      if (mounted.current) {
        setLoadError('Unable to load room details for reservation. Please try again.');
        setRoom(null);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    mounted.current = true;
    loadBookingContext();
    return () => {
      mounted.current = false;
    };
  }, [loadBookingContext]);

  const nights = useMemo(
    () => nightsBetween(form.check_in, form.check_out),
    [form.check_in, form.check_out]
  );

  const pricePerNight = Number(room?.price ?? 0);
  const estimatedTotal = nights > 0 && Number.isFinite(pricePerNight) ? nights * pricePerNight : 0;
  const activeStep = confirmedReceipt ? 2 : nights > 0 ? 1 : 0;
  const isRoomAvailable = room?.status === 'available';

  const handleFieldChange = (name, value) => {
    setSubmitError('');
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));

    if (name === 'check_in') {
      setForm((prev) => {
        let nextOut = prev.check_out;
        if (value && (!nextOut || nextOut <= value)) {
          const d = new Date(value);
          d.setDate(d.getDate() + 1);
          nextOut = d.toISOString().split('T')[0];
        }
        return { ...prev, check_in: value, check_out: nextOut };
      });
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.check_in) errors.check_in = 'Check-in date is required.';
    if (!form.check_out) errors.check_out = 'Check-out date is required.';
    if (form.check_in && form.check_out && nights <= 0) {
      errors.check_out = 'Check-out date must be after check-in date.';
    }
    if (!form.guest_name.trim()) {
      errors.guest_name = 'Full name is required for check-in.';
    }
    if (!form.guest_email.trim()) {
      errors.guest_email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(form.guest_email.trim())) {
      errors.guest_email = 'Please enter a valid email address.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    const token = localStorage.getItem('token');
    if (!token) {
      notify('Please sign in to complete your reservation.', 'warning');
      navigate('/login', { state: { from: location } });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        room_id: roomId,
        guest_name: form.guest_name.trim(),
        guest_email: form.guest_email.trim(),
        guest_phone: form.guest_phone.trim(),
        check_in: form.check_in,
        check_out: form.check_out,
      });

      const payload = res?.data ?? {};
      setConfirmedReceipt({
        nights: Number(payload.nights ?? nights),
        total_price: Number(payload.total_price ?? estimatedTotal),
        guest_name: form.guest_name.trim(),
        guest_email: form.guest_email.trim(),
        guest_phone: form.guest_phone.trim(),
        check_in: form.check_in,
        check_out: form.check_out,
        hotelName: hotel?.name || 'Selected Property',
        hotelCity: hotel?.city || '',
        roomNumber: room?.number,
        roomType: room?.type || 'Guest Room',
      });
      notify('Reservation confirmed successfully!', 'success');
    } catch (err) {
      console.error('booking submit error:', err);
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Unable to create reservation. Please verify availability and try again.';
      setSubmitError(message);
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box component="main" sx={{ flex: 1 }}>
        <Box sx={{ bgcolor: 'primary.main', py: 5 }}>
          <Container maxWidth="xl">
            <Skeleton width={200} height={24} sx={{ bgcolor: 'rgba(255,255,255,0.14)', mb: 2 }} />
            <Skeleton width="45%" height={48} sx={{ bgcolor: 'rgba(255,255,255,0.14)' }} />
          </Container>
        </Box>
        <Container maxWidth="xl" sx={{ py: 5 }}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Skeleton variant="rounded" height={460} sx={{ borderRadius: 4 }} />
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (loadError || !room) {
    return (
      <Box component="main" sx={{ flex: 1 }}>
        <Box sx={{ bgcolor: 'primary.main', color: '#FFFFFF', py: 5 }}>
          <Container maxWidth="xl">
            <Button
              component={Link}
              to="/hotels"
              startIcon={<ArrowLeft size={16} />}
              sx={{ color: 'rgba(250,248,245,0.75)', mb: 2, '&:hover': { color: '#FFFFFF' } }}
            >
              Back to Properties
            </Button>
            <Typography variant="h2" sx={{ color: '#FFFFFF' }}>
              Room Reservation Unavailable
            </Typography>
          </Container>
        </Box>
        <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
          <Alert
            severity="error"
            sx={{ borderRadius: 3, mb: 3, textAlign: 'left' }}
            action={
              <Button color="inherit" size="small" onClick={loadBookingContext}>
                Retry
              </Button>
            }
          >
            {loadError || `We couldn't locate Room ID ${roomId}.`}
          </Alert>
          <Button variant="contained" component={Link} to="/hotels">
            Browse Available Hotels
          </Button>
        </Container>
      </Box>
    );
  }

  const emailMismatch =
    Boolean(accountEmail) &&
    Boolean(form.guest_email.trim()) &&
    accountEmail.toLowerCase() !== form.guest_email.trim().toLowerCase();

  return (
    <Box component="main" sx={{ flex: 1, pb: { xs: 6, md: 10 } }}>
      {/* Editorial Header + Step Indicator */}
      <Box sx={{ bgcolor: 'primary.main', color: '#FFFFFF', pt: { xs: 4, md: 5 }, pb: { xs: 5, md: 6 } }}>
        <Container maxWidth="xl">
          <Breadcrumbs
            separator={<ChevronRight size={14} color="rgba(250,248,245,0.45)" />}
            aria-label="Breadcrumb"
            sx={{ mb: 2.5 }}
          >
            <Button
              component={Link}
              to="/"
              startIcon={<Home size={14} />}
              size="small"
              sx={{ color: 'rgba(250,248,245,0.72)', minWidth: 0, px: 0.75, '&:hover': { color: '#FFFFFF' } }}
            >
              Home
            </Button>
            {room.hotel_id ? (
              <Button
                component={Link}
                to={`/hotel/${room.hotel_id}`}
                size="small"
                sx={{ color: 'rgba(250,248,245,0.72)', minWidth: 0, px: 0.75, '&:hover': { color: '#FFFFFF' } }}
              >
                {hotel?.name || 'Hotel'}
              </Button>
            ) : (
              <Button
                component={Link}
                to="/hotels"
                size="small"
                sx={{ color: 'rgba(250,248,245,0.72)', minWidth: 0, px: 0.75, '&:hover': { color: '#FFFFFF' } }}
              >
                Properties
              </Button>
            )}
            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
              Reserve Room {room.number}
            </Typography>
          </Breadcrumbs>

          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, lg: 7 }}>
              <Typography variant="overline" sx={{ color: '#E4C196', fontWeight: 700, letterSpacing: '0.16em' }}>
                {confirmedReceipt ? 'RESERVATION COMPLETE' : 'DIRECT RESERVATION'}
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' }, color: '#FFFFFF', mt: 0.5 }}>
                {confirmedReceipt ? 'Your Stay Is Confirmed' : `Complete Your Booking`}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(250,248,245,0.78)', mt: 1 }}>
                {hotel?.name ? `${hotel.name}${hotel.city ? ` · ${hotel.city}` : ''} · ` : ''}
                Room {room.number} ({room.type || 'Guest Room'})
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                <Stepper activeStep={activeStep} alternativeLabel>
                  {BOOKING_STEPS.map((label, idx) => (
                    <Step key={label} completed={confirmedReceipt ? true : idx < activeStep}>
                      <StepLabel
                        sx={{
                          '& .MuiStepLabel-label': {
                            color: 'rgba(250,248,245,0.7)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            mt: 0.75,
                          },
                          '& .MuiStepLabel-label.Mui-active': {
                            color: '#FFFFFF',
                            fontWeight: 700,
                          },
                          '& .MuiStepLabel-label.Mui-completed': {
                            color: '#E4C196',
                          },
                          '& .MuiStepIcon-root': {
                            color: 'rgba(255,255,255,0.22)',
                          },
                          '& .MuiStepIcon-root.Mui-active': {
                            color: '#B5834B',
                          },
                          '& .MuiStepIcon-root.Mui-completed': {
                            color: '#1E7E5A',
                          },
                        }}
                      >
                        {label}
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ mt: { xs: 4, md: 5 } }}>
        {confirmedReceipt ? (
          /* =================================================
             STEP 3: CONFIRMATION RECEIPT VIEW
             ================================================= */
          <Box sx={{ maxWidth: 820, mx: 'auto' }} className="reveal-up">
            <Card
              sx={{
                borderRadius: 4,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 20px 50px rgba(19, 38, 47, 0.1)',
              }}
            >
              <Box
                sx={{
                  bgcolor: 'success.light',
                  px: { xs: 3, md: 5 },
                  py: 4,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      bgcolor: 'success.main',
                      color: '#FFFFFF',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <CheckCircle2 size={28} />
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontSize: '1.75rem', color: 'primary.main' }}>
                      Reservation Confirmed
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Your room has been reserved. Complete online payment anytime inside My Bookings.
                    </Typography>
                  </Box>
                </Stack>
                <Chip
                  label="Confirmed"
                  sx={{ bgcolor: '#1E7E5A', color: '#FFFFFF', fontWeight: 700, px: 1 }}
                />
              </Box>

              <CardContent sx={{ p: { xs: 3, md: 5 } }}>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em' }}>
                      PROPERTY & ROOM
                    </Typography>
                    <Typography variant="h5" sx={{ mt: 0.5, fontWeight: 700 }}>
                      {confirmedReceipt.hotelName}
                    </Typography>
                    {confirmedReceipt.hotelCity && (
                      <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary" sx={{ mt: 0.5 }}>
                        <MapPin size={14} color="#9A6C39" />
                        <Typography variant="body2">{confirmedReceipt.hotelCity}</Typography>
                      </Stack>
                    )}
                    <Typography variant="body2" sx={{ mt: 1.5, fontWeight: 600 }}>
                      Room {confirmedReceipt.roomNumber} · {confirmedReceipt.roomType}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em' }}>
                      STAY SCHEDULE
                    </Typography>
                    <Stack spacing={0.75} sx={{ mt: 0.5 }}>
                      <Typography variant="body2">
                        <strong>Check-in:</strong> {confirmedReceipt.check_in} (from 3:00 PM)
                      </Typography>
                      <Typography variant="body2">
                        <strong>Check-out:</strong> {confirmedReceipt.check_out} (by 11:00 AM)
                      </Typography>
                      <Typography variant="body2">
                        <strong>Duration:</strong> {confirmedReceipt.nights}{' '}
                        {confirmedReceipt.nights === 1 ? 'night' : 'nights'}
                      </Typography>
                    </Stack>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Divider />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em' }}>
                      GUEST DETAILS
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                      {confirmedReceipt.guest_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {confirmedReceipt.guest_email}
                    </Typography>
                    {confirmedReceipt.guest_phone && (
                      <Typography variant="body2" color="text.secondary">
                        {confirmedReceipt.guest_phone}
                      </Typography>
                    )}
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 3,
                        bgcolor: 'var(--color-limestone)',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" display="block">
                        Total Stay Amount
                      </Typography>
                      <Typography variant="h4" className="tabular-nums" sx={{ color: 'primary.main', mt: 0.25 }}>
                        ${confirmedReceipt.total_price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {confirmedReceipt.nights} {confirmedReceipt.nights === 1 ? 'night' : 'nights'} × $
                        {pricePerNight.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 4 }} />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
                  <Button component={Link} to="/" variant="text" color="primary">
                    Return Home
                  </Button>
                  <Button component={Link} to="/hotels" variant="outlined" color="primary">
                    Explore More Hotels
                  </Button>
                  <Button
                    component={Link}
                    to="/my-bookings"
                    variant="contained"
                    color="secondary"
                    size="large"
                    startIcon={<CreditCard size={17} />}
                    endIcon={<ArrowRight size={17} />}
                  >
                    View & Pay in My Bookings
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        ) : (
          /* =================================================
             STEPS 1 & 2: FORM + STICKY BOOKING SUMMARY
             ================================================= */
          <Box component="form" onSubmit={handleSubmit} noValidate>
            {!isRoomAvailable && (
              <Alert
                severity="warning"
                sx={{ mb: 4, borderRadius: 3 }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => navigate(room.hotel_id ? `/hotel/${room.hotel_id}` : '/hotels')}
                  >
                    Choose Another Room
                  </Button>
                }
              >
                Room {room.number} is currently marked as <strong>{room.status}</strong> and cannot be reserved right now.
              </Alert>
            )}

            {submitError && (
              <Alert severity="error" sx={{ mb: 4, borderRadius: 3 }}>
                {submitError}
              </Alert>
            )}

            <Grid container spacing={4} alignItems="flex-start">
              {/* Left Column: Dates & Guest Form */}
              <Grid size={{ xs: 12, lg: 7 }}>
                <Stack spacing={3.5}>
                  {/* Card 1: Stay Dates */}
                  <Card>
                    <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2.5,
                            bgcolor: 'var(--color-brass-100)',
                            color: 'secondary.dark',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <CalendarCheck size={19} />
                        </Box>
                        <Box>
                          <Typography variant="h4" sx={{ fontSize: '1.5rem' }}>
                            1. Stay Dates
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Standard check-in from 3:00 PM · check-out by 11:00 AM
                          </Typography>
                        </Box>
                      </Stack>

                      <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            required
                            label="Check-in Date"
                            type="date"
                            name="check_in"
                            value={form.check_in}
                            onChange={(e) => handleFieldChange('check_in', e.target.value)}
                            error={Boolean(fieldErrors.check_in)}
                            helperText={fieldErrors.check_in || ''}
                            slotProps={{
                              inputLabel: { shrink: true },
                              htmlInput: { min: getTodayIso() },
                            }}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            required
                            label="Check-out Date"
                            type="date"
                            name="check_out"
                            value={form.check_out}
                            onChange={(e) => handleFieldChange('check_out', e.target.value)}
                            error={Boolean(fieldErrors.check_out)}
                            helperText={fieldErrors.check_out || ''}
                            slotProps={{
                              inputLabel: { shrink: true },
                              htmlInput: { min: form.check_in || getTodayIso() },
                            }}
                          />
                        </Grid>
                      </Grid>

                      {nights > 0 && (
                        <Box
                          sx={{
                            mt: 2.5,
                            p: 1.75,
                            borderRadius: 2.5,
                            bgcolor: 'var(--color-limestone)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.25,
                          }}
                        >
                          <Clock size={16} color="#9A6C39" />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Selected length of stay: {nights} {nights === 1 ? 'night' : 'nights'}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>
                  </Card>

                  {/* Card 2: Guest Information */}
                  <Card>
                    <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2.5,
                            bgcolor: 'var(--color-brass-100)',
                            color: 'secondary.dark',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <User size={19} />
                        </Box>
                        <Box>
                          <Typography variant="h4" sx={{ fontSize: '1.5rem' }}>
                            2. Primary Guest Information
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Details for hotel reception and booking confirmation records
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack spacing={2.5}>
                        <TextField
                          fullWidth
                          required
                          label="Full Name"
                          name="guest_name"
                          placeholder="e.g. Jordan Taylor"
                          value={form.guest_name}
                          onChange={(e) => handleFieldChange('guest_name', e.target.value)}
                          error={Boolean(fieldErrors.guest_name)}
                          helperText={fieldErrors.guest_name || ''}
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
                          name="guest_email"
                          type="email"
                          placeholder="guest@example.com"
                          value={form.guest_email}
                          onChange={(e) => handleFieldChange('guest_email', e.target.value)}
                          error={Boolean(fieldErrors.guest_email)}
                          helperText={
                            fieldErrors.guest_email ||
                            (emailMismatch
                              ? `Note: My Bookings shows reservations matching your signed-in email (${accountEmail}).`
                              : 'Reservation status and My Bookings lookup use this email.')
                          }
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
                          label="Phone Number (Optional)"
                          name="guest_phone"
                          placeholder="+1 (555) 234-5678"
                          value={form.guest_phone}
                          onChange={(e) => handleFieldChange('guest_phone', e.target.value)}
                          helperText="Used by hotel staff if arrival coordination is needed."
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Phone size={17} color="#9A6C39" />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </Stack>
                    </CardContent>
                  </Card>
                </Stack>
              </Grid>

              {/* Right Column: Sticky Reservation Summary */}
              <Grid size={{ xs: 12, lg: 5 }}>
                <Box sx={{ position: { lg: 'sticky' }, top: { lg: 96 } }}>
                  <Card
                    sx={{
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      boxShadow: '0 16px 40px rgba(19, 38, 47, 0.09)',
                    }}
                  >
                    {/* Room Thumbnail Banner */}
                    <Box sx={{ position: 'relative', aspectRatio: '16 / 9', bgcolor: 'var(--color-limestone)' }}>
                      <Box
                        component="img"
                        src={getRoomImage(room, Number(roomId) || 0)}
                        alt={`${room.type || 'Room'} #${room.number}`}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <Chip
                        size="small"
                        label={isRoomAvailable ? 'Available for Booking' : room.status || 'Unavailable'}
                        sx={{
                          position: 'absolute',
                          top: 14,
                          right: 14,
                          bgcolor: isRoomAvailable ? 'rgba(30, 126, 90, 0.92)' : 'rgba(192, 57, 43, 0.9)',
                          color: '#FFFFFF',
                          fontWeight: 700,
                        }}
                      />
                    </Box>

                    <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
                      {hotel?.name && (
                        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: 'secondary.dark', mb: 0.5 }}>
                          <Building2 size={14} />
                          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                            {hotel.name}
                            {hotel.city ? ` · ${hotel.city}` : ''}
                          </Typography>
                        </Stack>
                      )}

                      <Typography variant="h4" sx={{ fontSize: '1.65rem', mb: 1.5 }}>
                        {room.type || 'Guest Room'}
                      </Typography>

                      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
                        <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                          <Hash size={14} color="#9A6C39" />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Room {room.number}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                          <Users size={14} color="#9A6C39" />
                          <Typography variant="body2">
                            Up to {room.capacity} {Number(room.capacity) === 1 ? 'Guest' : 'Guests'}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                          <BedDouble size={14} color="#9A6C39" />
                          <Typography variant="body2">{room.type || 'Standard'}</Typography>
                        </Stack>
                      </Stack>

                      <Divider sx={{ mb: 2.5 }} />

                      {/* Dates Preview */}
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          bgcolor: 'var(--color-limestone)',
                          mb: 2.5,
                        }}
                      >
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Check-in
                            </Typography>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
                              <Calendar size={14} color="#9A6C39" />
                              <Typography variant="body2" sx={{ fontWeight: 700 }} className="tabular-nums">
                                {form.check_in || '—'}
                              </Typography>
                            </Stack>
                          </Grid>
                          <Grid size={{ xs: 6 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Check-out
                            </Typography>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
                              <Calendar size={14} color="#9A6C39" />
                              <Typography variant="body2" sx={{ fontWeight: 700 }} className="tabular-nums">
                                {form.check_out || '—'}
                              </Typography>
                            </Stack>
                          </Grid>
                        </Grid>
                      </Box>

                      {/* Price Breakdown */}
                      <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em' }}>
                        PRICE BREAKDOWN
                      </Typography>
                      <Stack spacing={1.25} sx={{ mt: 1, mb: 2.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Nightly room rate
                          </Typography>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600 }}>
                            ${pricePerNight.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Duration
                          </Typography>
                          <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600 }}>
                            {nights} {nights === 1 ? 'night' : 'nights'}
                          </Typography>
                        </Box>
                        <Divider />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Total Stay Rate
                          </Typography>
                          <Typography variant="h4" className="tabular-nums" sx={{ color: 'primary.main' }}>
                            ${estimatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </Typography>
                        </Box>
                      </Stack>

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="secondary"
                        size="large"
                        disabled={!isRoomAvailable || nights <= 0 || submitting}
                        startIcon={
                          submitting ? (
                            <CircularProgress size={18} color="inherit" />
                          ) : (
                            <ShieldCheck size={18} />
                          )
                        }
                        sx={{ py: 1.5, fontSize: '0.98rem' }}
                      >
                        {submitting ? 'Confirming Reservation...' : 'Confirm Reservation'}
                      </Button>

                      <Button
                        fullWidth
                        variant="outlined"
                        color="primary"
                        startIcon={<ArrowLeft size={16} />}
                        onClick={() => navigate(room.hotel_id ? `/hotel/${room.hotel_id}` : -1)}
                        sx={{ mt: 1.25 }}
                      >
                        Back to Property Details
                      </Button>

                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2, textAlign: 'center', lineHeight: 1.5 }}>
                        Payment is completed directly from My Bookings after reservation confirmation.
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}
      </Container>
    </Box>
  );
}
