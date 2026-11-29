import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  ArrowUpDown,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  DoorOpen,
  Expand,
  Hash,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import api from '../../api/api';
import { getHotelGallery, getRoomImage } from '../../utils/hotelMedia';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function getTomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function nightsBetween(a, b) {
  if (!a || !b) return 0;
  const ms = new Date(b) - new Date(a);
  return ms > 0 ? Math.ceil(ms / 86400000) : 0;
}

const STATUS_STYLE = {
  available: { bg: '#EAF7F1', color: '#1E7E5A', label: 'Available' },
  occupied: { bg: '#FEF3C7', color: '#B45309', label: 'Occupied' },
  maintenance: { bg: '#FDECEC', color: '#C0392B', label: 'Maintenance' },
};

const STAY_POLICIES = [
  {
    icon: Clock,
    title: 'Check-in & Check-out',
    desc: 'Standard check-in from 3:00 PM; check-out until 11:00 AM.',
  },
  {
    icon: ShieldCheck,
    title: 'Instant Reservation',
    desc: 'Confirmed immediately in your booking dashboard upon submission.',
  },
  {
    icon: CreditCard,
    title: 'Direct Payment',
    desc: 'Complete room payment seamlessly inside My Bookings.',
  },
  {
    icon: Sparkles,
    title: 'Flexible Cancellations',
    desc: 'Cancel eligible active reservations directly from your account.',
  },
];

const ROOM_STATUS_FILTERS = ['all', 'available', 'occupied', 'maintenance'];

function HotelDetailsContent({ id }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const passedState = location.state || {};

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const [galleryIdx, setGalleryIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [checkIn, setCheckIn] = useState(
    () => passedState.checkIn || searchParams.get('checkIn') || getTodayIso()
  );
  const [checkOut, setCheckOut] = useState(
    () => passedState.checkOut || searchParams.get('checkOut') || getTomorrowIso()
  );
  const [guests, setGuests] = useState(
    () => Number(passedState.guests || searchParams.get('guests')) || 1
  );
  const [roomFilter, setRoomFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [roomSort, setRoomSort] = useState('available-first');

  const nights = nightsBetween(checkIn, checkOut);
  const dateInvalid = !checkIn || !checkOut || nights <= 0;

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [hRes, rRes] = await Promise.all([
        api.get(`/hotels/${id}`),
        api.get(`/rooms/hotel/${id}`),
      ]);
      if (!mounted.current) return;
      const h = hRes?.data?.data ?? hRes?.data ?? null;
      const r = rRes?.data?.data ?? rRes?.data ?? [];
      setHotel(h);
      setRooms(Array.isArray(r) ? r : []);
    } catch (err) {
      console.error('fetch hotel details error:', err);
      if (mounted.current) {
        setError('Unable to load hotel details. Please verify your connection or try again.');
        setHotel(null);
        setRooms([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    mounted.current = true;
    fetchDetails();
    return () => {
      mounted.current = false;
    };
  }, [fetchDetails]);

  useEffect(() => {
    if (!loading && hotel && location.hash === '#rooms') {
      const el = document.getElementById('rooms');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [loading, hotel, location.hash]);

  const gallery = useMemo(() => (hotel ? getHotelGallery(hotel) : []), [hotel]);

  const prevImage = () => setGalleryIdx((i) => (i === 0 ? gallery.length - 1 : i - 1));
  const nextImage = () => setGalleryIdx((i) => (i === gallery.length - 1 ? 0 : i + 1));

  const openLightboxAt = (index) => {
    setGalleryIdx(index);
    setLightboxOpen(true);
  };

  const roomTypes = useMemo(
    () => [...new Set(rooms.map((r) => r.type).filter(Boolean))].sort(),
    [rooms]
  );

  const inventoryMetrics = useMemo(() => {
    const avail = rooms.filter((r) => r.status === 'available');
    const prices = rooms.map((r) => Number(r.price)).filter((p) => Number.isFinite(p) && p > 0);
    const caps = rooms.map((r) => Number(r.capacity)).filter((c) => Number.isFinite(c) && c > 0);
    return {
      totalRooms: rooms.length,
      availableCount: avail.length,
      minPrice: prices.length ? Math.min(...prices) : null,
      maxPrice: prices.length ? Math.max(...prices) : null,
      maxCapacity: caps.length ? Math.max(...caps) : 0,
    };
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const list = rooms.filter((r) => {
      if (roomFilter !== 'all' && r.status !== roomFilter) return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (Number(guests) > 1 && Number(r.capacity) < Number(guests)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (roomSort === 'available-first') {
        if ((a.status === 'available') !== (b.status === 'available')) {
          return a.status === 'available' ? -1 : 1;
        }
        return Number(a.price) - Number(b.price);
      }
      if (roomSort === 'price-asc') return Number(a.price) - Number(b.price);
      if (roomSort === 'price-desc') return Number(b.price) - Number(a.price);
      if (roomSort === 'capacity-desc') return Number(b.capacity) - Number(a.capacity);
      return 0;
    });

    return list;
  }, [rooms, roomFilter, typeFilter, guests, roomSort]);

  const matchingAvailableCount = useMemo(
    () => filteredRooms.filter((r) => r.status === 'available').length,
    [filteredRooms]
  );

  const hasRoomFilters = roomFilter !== 'all' || typeFilter !== 'all' || Number(guests) > 1;

  const clearRoomFilters = () => {
    setRoomFilter('all');
    setTypeFilter('all');
    setGuests(1);
  };

  const handleSelectCheckIn = (val) => {
    setCheckIn(val);
    if (checkOut && val && checkOut <= val) {
      const nd = new Date(val);
      nd.setDate(nd.getDate() + 1);
      setCheckOut(nd.toISOString().split('T')[0]);
    }
  };

  const scrollToRooms = () => {
    const el = document.getElementById('rooms');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <Box component="main" sx={{ flex: 1 }}>
        <Box sx={{ bgcolor: 'primary.main', pt: 5, pb: 6 }}>
          <Container maxWidth="xl">
            <Skeleton width={160} height={24} sx={{ bgcolor: 'rgba(255,255,255,0.12)', mb: 2 }} />
            <Skeleton width="55%" height={52} sx={{ bgcolor: 'rgba(255,255,255,0.12)', mb: 1.5 }} />
            <Skeleton width="35%" height={28} sx={{ bgcolor: 'rgba(255,255,255,0.12)' }} />
          </Container>
        </Box>
        <Container maxWidth="xl" sx={{ py: 5 }}>
          <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4, mb: 4 }} />
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Skeleton width="45%" height={36} sx={{ mb: 2 }} />
              <Skeleton width="100%" height={90} />
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} />
            </Grid>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (error || !hotel) {
    return (
      <Box component="main" sx={{ flex: 1 }}>
        <Box sx={{ bgcolor: 'primary.main', pt: 5, pb: 6 }}>
          <Container maxWidth="xl">
            <Button
              component={Link}
              to="/hotels"
              startIcon={<ChevronLeft size={16} />}
              sx={{ color: 'rgba(250,248,245,0.75)', mb: 2, '&:hover': { color: '#FFFFFF' } }}
            >
              Back to Hotels
            </Button>
            <Typography variant="h2" sx={{ color: '#FFFFFF' }}>
              Property Unavailable
            </Typography>
          </Container>
        </Box>
        <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
          <Alert
            severity="error"
            sx={{ borderRadius: 3, mb: 3, textAlign: 'left' }}
            action={
              <Button color="inherit" size="small" onClick={fetchDetails}>
                Retry
              </Button>
            }
          >
            {error || `We couldn't find hotel details for ID: ${id}.`}
          </Alert>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button variant="contained" component={Link} to="/hotels">
              Browse All Hotels
            </Button>
            <Button variant="outlined" component={Link} to="/">
              Back to Home
            </Button>
          </Stack>
        </Container>
      </Box>
    );
  }

  return (
    <Box component="main" sx={{ flex: 1 }}>
      {/* Editorial Property Header */}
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
            <Button
              component={Link}
              to="/hotels"
              size="small"
              sx={{ color: 'rgba(250,248,245,0.72)', minWidth: 0, px: 0.75, '&:hover': { color: '#FFFFFF' } }}
            >
              Properties
            </Button>
            <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600 }} noWrap>
              {hotel.name}
            </Typography>
          </Breadcrumbs>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'flex-start', md: 'flex-end' },
              justifyContent: 'space-between',
              gap: 3,
            }}
          >
            <Box>
              <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '3.4rem' }, color: '#FFFFFF', mb: 1.5 }}>
                {hotel.name}
              </Typography>
              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip
                  icon={<MapPin size={14} color="#E4C196" />}
                  label={[hotel.address, hotel.city].filter(Boolean).join(', ') || 'Central Location'}
                  sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#FAF8F5', fontWeight: 600 }}
                />
                <Chip
                  icon={<DoorOpen size={14} color="#E4C196" />}
                  label={`${inventoryMetrics.totalRooms} ${inventoryMetrics.totalRooms === 1 ? 'Room' : 'Rooms'} Listed`}
                  sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#FAF8F5', fontWeight: 600 }}
                />
                <Chip
                  icon={<CheckCircle2 size={14} />}
                  label={
                    inventoryMetrics.availableCount > 0
                      ? `${inventoryMetrics.availableCount} Available Now`
                      : 'No Rooms Available'
                  }
                  sx={{
                    bgcolor: inventoryMetrics.availableCount > 0 ? 'rgba(30,126,90,0.88)' : 'rgba(180,83,9,0.85)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                  }}
                />
              </Stack>
            </Box>

            {inventoryMetrics.minPrice !== null && (
              <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Typography variant="caption" sx={{ color: '#E4C196', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>
                  Rates starting from
                </Typography>
                <Typography variant="h3" className="tabular-nums" sx={{ color: '#FFFFFF', fontSize: '2.25rem', lineHeight: 1.1 }}>
                  ${inventoryMetrics.minPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  <Typography component="span" variant="body2" sx={{ color: 'rgba(250,248,245,0.75)', ml: 0.75 }}>
                    / night
                  </Typography>
                </Typography>
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      {/* Editorial Gallery Showcase */}
      <Container maxWidth="xl" sx={{ pt: { xs: 3.5, md: 5 } }}>
        {/* Desktop Bento Gallery */}
        <Box
          sx={{
            display: { xs: 'none', md: 'grid' },
            gridTemplateColumns: '2fr 1fr',
            gridTemplateRows: '215px 215px',
            gap: 1.5,
            borderRadius: 4,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Main Hero Image */}
          <Box
            component="button"
            type="button"
            onClick={() => openLightboxAt(0)}
            aria-label={`View ${hotel.name} main photograph`}
            sx={{
              gridRow: '1 / span 2',
              p: 0,
              border: 'none',
              cursor: 'pointer',
              overflow: 'hidden',
              position: 'relative',
              bgcolor: 'var(--color-limestone)',
              '&:hover img': { transform: 'scale(1.03)' },
            }}
          >
            <Box
              component="img"
              src={gallery[0]}
              alt={`${hotel.name} primary exterior`}
              sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 450ms var(--ease-editorial)' }}
            />
          </Box>

          {/* Stacked Side Images */}
          {[1, 2].map((idx) => (
            <Box
              key={idx}
              component="button"
              type="button"
              onClick={() => openLightboxAt(idx)}
              aria-label={`View ${hotel.name} gallery photograph ${idx + 1}`}
              sx={{
                p: 0,
                border: 'none',
                cursor: 'pointer',
                overflow: 'hidden',
                position: 'relative',
                bgcolor: 'var(--color-limestone)',
                '&:hover img': { transform: 'scale(1.04)' },
              }}
            >
              <Box
                component="img"
                src={gallery[idx] || gallery[0]}
                alt={`${hotel.name} view ${idx + 1}`}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 450ms var(--ease-editorial)' }}
              />
            </Box>
          ))}

          {/* Floating View All Photos Button */}
          <Button
            size="small"
            variant="contained"
            startIcon={<Expand size={15} />}
            onClick={() => openLightboxAt(0)}
            sx={{
              position: 'absolute',
              bottom: 16,
              right: 16,
              bgcolor: 'rgba(255,255,255,0.94)',
              color: 'primary.main',
              backdropFilter: 'blur(8px)',
              '&:hover': { bgcolor: '#FFFFFF' },
            }}
          >
            View All {gallery.length} Photos
          </Button>
        </Box>

        {/* Mobile Carousel Gallery */}
        <Box sx={{ display: { xs: 'block', md: 'none' }, position: 'relative', borderRadius: 3, overflow: 'hidden', aspectRatio: '16 / 10', bgcolor: 'var(--color-limestone)' }}>
          <Box
            component="img"
            src={gallery[galleryIdx]}
            alt={`${hotel.name} photo ${galleryIdx + 1}`}
            onClick={() => openLightboxAt(galleryIdx)}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          {gallery.length > 1 && (
            <>
              <IconButton
                onClick={prevImage}
                aria-label="Previous photo"
                size="small"
                sx={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(255,255,255,0.9)', color: 'primary.main', '&:hover': { bgcolor: '#FFFFFF' } }}
              >
                <ChevronLeft size={18} />
              </IconButton>
              <IconButton
                onClick={nextImage}
                aria-label="Next photo"
                size="small"
                sx={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(255,255,255,0.9)', color: 'primary.main', '&:hover': { bgcolor: '#FFFFFF' } }}
              >
                <ChevronRight size={18} />
              </IconButton>
              <Chip
                size="small"
                label={`${galleryIdx + 1} / ${gallery.length}`}
                sx={{ position: 'absolute', bottom: 10, right: 10, bgcolor: 'rgba(19,38,47,0.78)', color: '#FFFFFF', fontWeight: 600 }}
              />
            </>
          )}
        </Box>
      </Container>

      {/* Main Content + Sticky Booking Summary */}
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={5}>
          {/* Left Column: Description, Property Facts, Stay Policies */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Box sx={{ mb: 5 }}>
              <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.14em' }}>
                ABOUT THIS PROPERTY
              </Typography>
              <Typography variant="h3" sx={{ fontSize: { xs: '1.75rem', md: '2.25rem' }, mt: 0.5, mb: 2 }}>
                Overview & Location
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8, mb: 3.5 }}>
                {hotel.description || 'Thoughtfully maintained accommodations offering clear nightly rates and immediate reservation confirmation.'}
              </Typography>

              {/* Derived Live Inventory Summary */}
              <Grid container spacing={2}>
                {[
                  {
                    label: 'Total Inventory',
                    value: `${inventoryMetrics.totalRooms} ${inventoryMetrics.totalRooms === 1 ? 'Room' : 'Rooms'}`,
                  },
                  {
                    label: 'Currently Available',
                    value: `${inventoryMetrics.availableCount} Ready`,
                  },
                  {
                    label: 'Room Categories',
                    value: roomTypes.length > 0 ? roomTypes.join(', ') : 'Standard',
                  },
                  {
                    label: 'Max Room Capacity',
                    value: inventoryMetrics.maxCapacity > 0 ? `Up to ${inventoryMetrics.maxCapacity} Guests` : 'See rooms',
                  },
                ].map((stat) => (
                  <Grid key={stat.label} size={{ xs: 6, sm: 3 }}>
                    <Box
                      sx={{
                        p: 2.25,
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        height: '100%',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                        {stat.label}
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {stat.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* Standard Policies */}
            <Box>
              <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.14em' }}>
                BOOKING STANDARDS
              </Typography>
              <Typography variant="h4" sx={{ fontSize: '1.75rem', mt: 0.5, mb: 2.5 }}>
                Stay & Reservation Guidelines
              </Typography>
              <Grid container spacing={2.5}>
                {STAY_POLICIES.map((policy) => {
                  const Icon = policy.icon;
                  return (
                    <Grid key={policy.title} size={{ xs: 12, sm: 6 }}>
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          bgcolor: 'var(--color-limestone)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1.75,
                          height: '100%',
                        }}
                      >
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            bgcolor: 'background.paper',
                            color: 'secondary.dark',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={18} />
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.4 }}>
                            {policy.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                            {policy.desc}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </Grid>

          {/* Right Column: Sticky Plan Your Stay Card */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Box sx={{ position: { lg: 'sticky' }, top: { lg: 96 } }}>
              <Card
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: '0 12px 32px rgba(19, 38, 47, 0.08)',
                }}
              >
                <Typography variant="h4" sx={{ fontSize: '1.55rem', mb: 0.5 }}>
                  Plan Your Stay
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Choose your dates and party size to calculate room totals below.
                </Typography>

                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Check-in Date"
                    type="date"
                    size="small"
                    value={checkIn}
                    onChange={(e) => handleSelectCheckIn(e.target.value)}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: getTodayIso() },
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Check-out Date"
                    type="date"
                    size="small"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    error={dateInvalid}
                    helperText={dateInvalid ? 'Check-out must be at least 1 night after check-in.' : ''}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: checkIn || getTodayIso() },
                    }}
                  />
                  <TextField
                    select
                    fullWidth
                    label="Guests"
                    size="small"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 6].map((n) => (
                      <MenuItem key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                {!dateInvalid && (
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
                    <Calendar size={17} color="#9A6C39" />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {nights} {nights === 1 ? 'night' : 'nights'} · {guests} {guests === 1 ? 'guest' : 'guests'}
                    </Typography>
                  </Box>
                )}

                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: matchingAvailableCount > 0 ? 'success.light' : 'warning.light',
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: matchingAvailableCount > 0 ? 'success.main' : 'warning.main',
                    }}
                  >
                    {matchingAvailableCount > 0
                      ? `${matchingAvailableCount} matching ${matchingAvailableCount === 1 ? 'room' : 'rooms'} available`
                      : 'No available rooms match current filters'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Out of {inventoryMetrics.totalRooms} total {inventoryMetrics.totalRooms === 1 ? 'room' : 'rooms'} at {hotel.name}
                  </Typography>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={scrollToRooms}
                  endIcon={<ArrowRight size={17} />}
                  sx={{ mt: 2.5 }}
                >
                  Select a Room Below
                </Button>
              </Card>
            </Box>
          </Grid>
        </Grid>

        {/* Room Selection Grid */}
        <Box id="rooms" sx={{ mt: { xs: 6, md: 8 }, pt: { xs: 4, md: 5 }, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              alignItems: { lg: 'flex-end' },
              justifyContent: 'space-between',
              gap: 2.5,
              mb: 4,
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.14em' }}>
                ACCOMMODATIONS & INVENTORY
              </Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mt: 0.5 }}>
                Select Your Room
              </Typography>
              {Number(guests) > 1 && (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Filtered for capacity of
                  </Typography>
                  <Chip
                    size="small"
                    icon={<Users size={12} />}
                    label={`${guests}+ Guests`}
                    onDelete={() => setGuests(1)}
                  />
                </Stack>
              )}
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" useFlexGap>
              {ROOM_STATUS_FILTERS.map((f) => {
                const count = f === 'all' ? rooms.length : rooms.filter((r) => r.status === f).length;
                return (
                  <Chip
                    key={f}
                    label={`${f.charAt(0).toUpperCase() + f.slice(1)} (${count})`}
                    onClick={() => setRoomFilter(f)}
                    variant={roomFilter === f ? 'filled' : 'outlined'}
                    color={roomFilter === f ? 'primary' : 'default'}
                    sx={{ cursor: 'pointer' }}
                  />
                );
              })}

              {roomTypes.length > 1 && (
                <TextField
                  select
                  size="small"
                  label="Category"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  sx={{ minWidth: 145 }}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {roomTypes.map((t) => (
                    <MenuItem key={t} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {rooms.length > 1 && (
                <TextField
                  select
                  size="small"
                  label="Sort"
                  value={roomSort}
                  onChange={(e) => setRoomSort(e.target.value)}
                  sx={{ minWidth: 165 }}
                  slotProps={{
                    input: {
                      startAdornment: <ArrowUpDown size={14} color="#9A6C39" style={{ marginRight: 6 }} />,
                    },
                  }}
                >
                  <MenuItem value="available-first">Available First</MenuItem>
                  <MenuItem value="price-asc">Rate: Low to High</MenuItem>
                  <MenuItem value="price-desc">Rate: High to Low</MenuItem>
                  <MenuItem value="capacity-desc">Largest Capacity</MenuItem>
                </TextField>
              )}
            </Stack>
          </Box>

          {filteredRooms.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 8,
                px: 3,
                borderRadius: 4,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <DoorOpen size={42} color="#9A6C39" style={{ margin: '0 auto 12px' }} />
              <Typography variant="h4" sx={{ mb: 1 }}>
                {rooms.length === 0 ? 'No Rooms Listed Yet' : 'No Rooms Match Your Criteria'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', mb: 3 }}>
                {rooms.length === 0
                  ? 'Room inventory for this hotel has not been added yet.'
                  : 'Try adjusting the room status, category, or guest capacity filter.'}
              </Typography>
              {hasRoomFilters && (
                <Button variant="contained" onClick={clearRoomFilters} startIcon={<X size={16} />}>
                  Reset Room Filters
                </Button>
              )}
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredRooms.map((room, idx) => {
                const status = STATUS_STYLE[room.status] || STATUS_STYLE.maintenance;
                const price = Number(room.price);
                const validPrice = Number.isFinite(price);
                const totalPrice = !dateInvalid && validPrice ? price * nights : null;
                const isAvailable = room.status === 'available';

                return (
                  <Grid key={room.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                    <Card
                      className="reveal-up"
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        animationDelay: `${idx * 45}ms`,
                        opacity: isAvailable ? 1 : 0.85,
                        transition: 'transform 260ms var(--ease-editorial), box-shadow 260ms, border-color 260ms',
                        '&:hover': {
                          transform: isAvailable ? 'translateY(-4px)' : 'none',
                          boxShadow: isAvailable ? '0 16px 36px rgba(19, 38, 47, 0.1)' : undefined,
                          borderColor: isAvailable ? 'secondary.light' : undefined,
                        },
                        '&:hover .room-img': { transform: isAvailable ? 'scale(1.04)' : 'none' },
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          aspectRatio: '16 / 10',
                          overflow: 'hidden',
                          bgcolor: 'var(--color-limestone)',
                        }}
                      >
                        <Box
                          component="img"
                          className="room-img"
                          src={getRoomImage(room, idx)}
                          alt={`${room.type || 'Room'} number ${room.number}`}
                          loading="lazy"
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 400ms var(--ease-editorial)',
                          }}
                        />
                        <Chip
                          size="small"
                          label={status.label}
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            bgcolor: status.bg,
                            color: status.color,
                            fontWeight: 700,
                            fontSize: '0.74rem',
                          }}
                        />
                      </Box>

                      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                          <Box>
                            <Typography variant="h4" sx={{ fontSize: '1.45rem', mb: 0.35 }}>
                              {room.type || 'Guest Room'}
                            </Typography>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Hash size={13} color="#9A6C39" />
                              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                Room {room.number}
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>

                        <Stack direction="row" spacing={2} sx={{ mb: 2.5 }}>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Users size={15} color="#53616A" />
                            <Typography variant="body2" color="text.secondary">
                              {room.capacity} {Number(room.capacity) === 1 ? 'Guest' : 'Guests'}
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <BedDouble size={15} color="#53616A" />
                            <Typography variant="body2" color="text.secondary">
                              {room.type || 'Standard'}
                            </Typography>
                          </Stack>
                        </Stack>

                        <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                              {validPrice
                                ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
                                : '—'}
                              <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                                {' '}/ night
                              </Typography>
                            </Typography>
                            {totalPrice !== null && (
                              <Typography variant="caption" color="text.secondary" className="tabular-nums">
                                ${totalPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} estimated for {nights} {nights === 1 ? 'night' : 'nights'}
                              </Typography>
                            )}
                          </Box>

                          <Button
                            fullWidth
                            variant="contained"
                            color="primary"
                            disabled={!isAvailable || dateInvalid}
                            endIcon={isAvailable ? <ArrowRight size={16} /> : null}
                            onClick={() =>
                              navigate(`/booking/${room.id}`, {
                                state: {
                                  checkIn,
                                  checkOut,
                                  guests,
                                  hotelName: hotel.name,
                                  hotelCity: hotel.city,
                                },
                              })
                            }
                          >
                            {!isAvailable
                              ? status.label
                              : dateInvalid
                                ? 'Select Valid Dates'
                                : 'Reserve Room'}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Container>

      {/* Photo Lightbox Modal */}
      <Dialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#0C181E',
              color: '#FFFFFF',
              borderRadius: 4,
              border: '1px solid rgba(255,255,255,0.12)',
              overflow: 'hidden',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {hotel.name} · Photo {galleryIdx + 1} of {gallery.length}
          </Typography>
          <IconButton aria-label="Close gallery" onClick={() => setLightboxOpen(false)} sx={{ color: '#FFFFFF' }}>
            <X size={20} />
          </IconButton>
        </Box>

        <Box sx={{ position: 'relative', aspectRatio: '16 / 10', bgcolor: '#081014' }}>
          <Box
            component="img"
            src={gallery[galleryIdx]}
            alt={`${hotel.name} gallery photo ${galleryIdx + 1}`}
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
          {gallery.length > 1 && (
            <>
              <IconButton
                onClick={prevImage}
                aria-label="Previous gallery image"
                sx={{
                  position: 'absolute',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' },
                }}
              >
                <ChevronLeft size={22} />
              </IconButton>
              <IconButton
                onClick={nextImage}
                aria-label="Next gallery image"
                sx={{
                  position: 'absolute',
                  right: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' },
                }}
              >
                <ChevronRight size={22} />
              </IconButton>
            </>
          )}
        </Box>

        {gallery.length > 1 && (
          <Stack direction="row" spacing={1} justifyContent="center" sx={{ p: 2, overflowX: 'auto' }}>
            {gallery.map((img, i) => (
              <Box
                key={i}
                component="button"
                type="button"
                onClick={() => setGalleryIdx(i)}
                aria-label={`Select thumbnail ${i + 1}`}
                sx={{
                  p: 0,
                  width: 72,
                  height: 48,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: i === galleryIdx ? 'secondary.main' : 'transparent',
                  opacity: i === galleryIdx ? 1 : 0.55,
                  cursor: 'pointer',
                  bgcolor: 'transparent',
                }}
              >
                <Box component="img" src={img} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </Box>
            ))}
          </Stack>
        )}
      </Dialog>
    </Box>
  );
}

export default function HotelDetails() {
  const { id } = useParams();
  return <HotelDetailsContent key={id} id={id} />;
}
