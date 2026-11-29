import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  ConciergeBell,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import api from '../../api/api';
import { getHotelImage, HERO_IMAGE } from '../../utils/hotelMedia';

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

function getTomorrowIso() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

const HOSPITALITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Direct Transparent Rates',
    description: 'Every nightly rate shown comes straight from live property room inventories with zero hidden booking markups.',
  },
  {
    icon: BedDouble,
    title: 'Live Room Availability',
    description: 'Inspect real-time room status, guest capacity, and suite categories before reserving your dates.',
  },
  {
    icon: ConciergeBell,
    title: 'Thoughtful Hospitality',
    description: 'Dedicated check-in readiness, flexible booking management, and instant reservation records.',
  },
  {
    icon: Wifi,
    title: 'Designed for Every Stay',
    description: 'From quiet solo retreats to multi-guest suites tailored for business and leisure travelers.',
  },
];

const CURATED_EXPERIENCES = [
  {
    eyebrow: '01 · ARCHITECTURE & CALM',
    title: 'Quiet Sanctuary Suites',
    copy: 'Warm stone, soft daylight, and spacious layouts engineered for restful sleep and unhurried mornings.',
    image: '/images/room-suite.jpg',
  },
  {
    eyebrow: '02 · ATRIUM & LOUNGE',
    title: 'Welcoming Public Spaces',
    copy: 'Sunlit lobbies and attentive reception desks crafted to make arrival feel effortless from the very first step.',
    image: '/images/hotel-lobby-2.jpg',
  },
  {
    eyebrow: '03 · EVENINGS & SKYLINE',
    title: 'Golden Hour Terraces',
    copy: 'Rooftop lounges and outdoor courtyards that bring local atmosphere and serenity to every stay.',
    image: '/images/hotel-terrace-3.jpg',
  },
];

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [checkIn, setCheckIn] = useState(getTodayIso());
  const [checkOut, setCheckOut] = useState(getTomorrowIso());
  const [guests, setGuests] = useState(1);

  const [userName] = useState(() => (localStorage.getItem('token') ? localStorage.getItem('name') || '' : ''));
  const mounted = useRef(true);

  const fetchCatalog = async () => {
    setLoading(true);
    setError('');
    try {
      const [hotelsRes, roomsRes] = await Promise.all([
        api.get('/hotels'),
        api.get('/rooms'),
      ]);
      if (!mounted.current) return;
      const hotelsData = hotelsRes?.data?.data ?? hotelsRes?.data ?? [];
      const roomsData = roomsRes?.data?.data ?? roomsRes?.data ?? [];
      setHotels(Array.isArray(hotelsData) ? hotelsData : []);
      setRooms(Array.isArray(roomsData) ? roomsData : []);
    } catch (err) {
      console.error('fetchCatalog', err);
      if (mounted.current) {
        setError('Unable to load hotels right now. Please verify the backend API is running and try again.');
        setHotels([]);
        setRooms([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    mounted.current = true;
    fetchCatalog();
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (location.hash === '#properties') {
      const el = document.getElementById('properties');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  // Aggregate real room metrics per hotel without inventing prices or availability
  const enrichedHotels = useMemo(() => {
    const roomsByHotel = new Map();
    rooms.forEach((room) => {
      const hId = Number(room.hotel_id);
      if (!roomsByHotel.has(hId)) roomsByHotel.set(hId, []);
      roomsByHotel.get(hId).push(room);
    });

    return hotels.map((hotel, index) => {
      const hotelRooms = roomsByHotel.get(Number(hotel.id)) || [];
      const availableRooms = hotelRooms.filter((r) => r.status === 'available');
      const prices = hotelRooms.map((r) => Number(r.price)).filter((p) => Number.isFinite(p) && p > 0);
      const capacities = hotelRooms.map((r) => Number(r.capacity)).filter((c) => Number.isFinite(c) && c > 0);
      const roomTypes = [...new Set(hotelRooms.map((r) => r.type).filter(Boolean))];

      return {
        ...hotel,
        image: getHotelImage(hotel, index),
        totalRooms: hotelRooms.length,
        availableCount: availableRooms.length,
        minPrice: prices.length > 0 ? Math.min(...prices) : null,
        maxCapacity: capacities.length > 0 ? Math.max(...capacities) : 0,
        roomTypes,
      };
    });
  }, [hotels, rooms]);

  // Dynamic destination cities derived directly from database hotels
  const destinations = useMemo(() => {
    const cityCounts = new Map();
    enrichedHotels.forEach((h) => {
      const city = (h.city || '').trim();
      if (!city) return;
      cityCounts.set(city, (cityCounts.get(city) || 0) + 1);
    });
    return Array.from(cityCounts.entries()).map(([city, count]) => ({ city, count }));
  }, [enrichedHotels]);

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedHotels.filter((hotel) => {
      const matchesCity =
        selectedCity === 'all' ||
        (hotel.city || '').toLowerCase() === selectedCity.toLowerCase();

      const matchesQuery =
        !q ||
        (hotel.name || '').toLowerCase().includes(q) ||
        (hotel.city || '').toLowerCase().includes(q) ||
        (hotel.address || '').toLowerCase().includes(q) ||
        (hotel.description || '').toLowerCase().includes(q);

      const matchesGuests =
        Number(guests) <= 1 ||
        hotel.totalRooms === 0 ||
        hotel.maxCapacity >= Number(guests);

      return matchesCity && matchesQuery && matchesGuests;
    });
  }, [enrichedHotels, searchQuery, selectedCity, guests]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || selectedCity !== 'all' || Number(guests) > 1;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCity !== 'all') params.set('city', selectedCity);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (Number(guests) > 1) params.set('guests', String(guests));
    const qs = params.toString();
    navigate(qs ? `/hotels?${qs}` : '/hotels');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('all');
    setGuests(1);
  };

  const handleSelectCheckIn = (val) => {
    setCheckIn(val);
    if (checkOut && val && checkOut <= val) {
      const nextDay = new Date(val);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(nextDay.toISOString().split('T')[0]);
    }
  };

  const buildHotelLinkState = () => ({
    checkIn,
    checkOut,
    guests,
  });

  return (
    <Box component="main" sx={{ flex: 1 }}>
      {/* =========================================
          HERO SECTION WITH EDITORIAL SEARCH BAR
          ========================================= */}
      <Box
        sx={{
          position: 'relative',
          minHeight: { xs: 560, md: 650 },
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          bgcolor: 'primary.dark',
          color: '#FFFFFF',
          py: { xs: 8, md: 10 },
        }}
      >
        <Box
          component="img"
          src={HERO_IMAGE}
          alt="Warm architectural luxury hotel courtyard at twilight with reflecting pool"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(12, 24, 30, 0.56) 0%, rgba(12, 24, 30, 0.45) 45%, rgba(12, 24, 30, 0.84) 100%)',
          }}
        />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
          <Box sx={{ maxWidth: 780, mx: 'auto', textAlign: 'center', mb: { xs: 5, md: 6 } }}>
            <Chip
              icon={<Sparkles size={14} color="#C89B67" />}
              label="CURATED HOTELS & DIRECT RESERVATIONS"
              sx={{
                mb: 2.5,
                bgcolor: 'rgba(19, 38, 47, 0.72)',
                color: '#FAF8F5',
                border: '1px solid rgba(200, 155, 103, 0.45)',
                backdropFilter: 'blur(8px)',
                fontSize: '0.72rem',
                letterSpacing: '0.14em',
                px: 1,
              }}
            />

            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', sm: '3.4rem', md: '4.35rem' },
                fontWeight: 600,
                color: '#FFFFFF',
                textShadow: '0 6px 24px rgba(0, 0, 0, 0.35)',
                mb: 2,
              }}
            >
              Stay in Spaces Built for{' '}
              <Box component="span" sx={{ fontStyle: 'italic', color: '#E4C196' }}>
                Quiet Comfort
              </Box>
            </Typography>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 400,
                fontSize: { xs: '1rem', md: '1.15rem' },
                color: 'rgba(250, 248, 245, 0.88)',
                maxWidth: 620,
                mx: 'auto',
                lineHeight: 1.65,
              }}
            >
              Browse verified hotels, explore live room availability, and reserve directly with clear nightly rates.
            </Typography>
          </Box>

          {/* Prominent Hotel Search Widget */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            aria-label="Search hotels and availability"
            sx={{
              maxWidth: 1060,
              mx: 'auto',
              p: { xs: 2, md: 2.25 },
              borderRadius: { xs: 4, md: 5 },
              bgcolor: 'rgba(255, 255, 255, 0.97)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(228, 223, 215, 0.9)',
              boxShadow: '0 24px 60px rgba(12, 24, 30, 0.34)',
              color: 'text.primary',
            }}
          >
            <Grid container spacing={1.5} alignItems="center">
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Destination or Hotel"
                  placeholder="City, hotel name, or neighborhood"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search size={17} color="#9A6C39" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 6, sm: 4, md: 2.25 }}>
                <TextField
                  fullWidth
                  label="Check-in"
                  type="date"
                  size="small"
                  value={checkIn}
                  onChange={(e) => handleSelectCheckIn(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: getTodayIso() },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 6, sm: 4, md: 2.25 }}>
                <TextField
                  fullWidth
                  label="Check-out"
                  type="date"
                  size="small"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: checkIn || getTodayIso() },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4, md: 1.75 }}>
                <TextField
                  select
                  fullWidth
                  label="Guests"
                  size="small"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 6].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} {num === 1 ? 'Guest' : 'Guests'}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 1.75 }}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  color="secondary"
                  size="large"
                  sx={{ height: 42, fontWeight: 700 }}
                >
                  Search
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* =========================================
          VALUE PILLARS STRIP
          ========================================= */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', py: { xs: 4, md: 5 } }}>
        <Container maxWidth="xl">
          <Grid container spacing={3}>
            {HOSPITALITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Grid key={pillar.title} size={{ xs: 12, sm: 6, lg: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75 }}>
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2.5,
                        bgcolor: 'var(--color-brass-100)',
                        color: 'secondary.dark',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.4 }}>
                        {pillar.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                        {pillar.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      {/* =========================================
          FEATURED HOTELS & DESTINATION FILTERS
          ========================================= */}
      <Box id="properties" component="section" sx={{ py: { xs: 7, md: 10 } }}>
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
              <Typography
                variant="overline"
                sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em' }}
              >
                THE COLLECTION
              </Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, mt: 0.5 }}>
                Featured Hotels & Properties
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 600 }}>
                Explore live properties, compare room availability, and select your preferred suite.
              </Typography>
            </Box>

            {/* City / Destination Quick Filter Chips */}
            {destinations.length > 0 && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={`All Destinations (${enrichedHotels.length})`}
                  onClick={() => setSelectedCity('all')}
                  variant={selectedCity === 'all' ? 'filled' : 'outlined'}
                  color={selectedCity === 'all' ? 'primary' : 'default'}
                  sx={{ cursor: 'pointer' }}
                />
                {destinations.map((d) => (
                  <Chip
                    key={d.city}
                    icon={<Compass size={14} />}
                    label={`${d.city} (${d.count})`}
                    onClick={() => setSelectedCity(d.city)}
                    variant={selectedCity.toLowerCase() === d.city.toLowerCase() ? 'filled' : 'outlined'}
                    color={selectedCity.toLowerCase() === d.city.toLowerCase() ? 'primary' : 'default'}
                    sx={{ cursor: 'pointer' }}
                  />
                ))}
              </Stack>
            )}
          </Box>

          {/* Active Search Summary Bar */}
          {hasActiveFilters && (
            <Box
              sx={{
                mb: 4,
                p: 2,
                borderRadius: 3,
                bgcolor: 'var(--color-limestone)',
                border: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="body2" sx={{ fontWeight: 600, mr: 0.5 }}>
                  Showing {filteredHotels.length} {filteredHotels.length === 1 ? 'property' : 'properties'}
                </Typography>
                {searchQuery.trim() && (
                  <Chip
                    size="small"
                    label={`Query: "${searchQuery.trim()}"`}
                    onDelete={() => setSearchQuery('')}
                  />
                )}
                {selectedCity !== 'all' && (
                  <Chip
                    size="small"
                    label={`City: ${selectedCity}`}
                    onDelete={() => setSelectedCity('all')}
                  />
                )}
                {Number(guests) > 1 && (
                  <Chip
                    size="small"
                    label={`Min ${guests} Guests`}
                    onDelete={() => setGuests(1)}
                  />
                )}
              </Stack>
              <Button size="small" startIcon={<X size={15} />} onClick={resetFilters}>
                Clear All
              </Button>
            </Box>
          )}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 4, borderRadius: 3 }}
              action={
                <Button color="inherit" size="small" onClick={fetchCatalog}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {loading ? (
            <Grid container spacing={3}>
              {[1, 2, 3].map((item) => (
                <Grid key={item} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card sx={{ height: '100%' }}>
                    <Skeleton variant="rectangular" height={240} />
                    <CardContent sx={{ p: 3 }}>
                      <Skeleton width="65%" height={34} />
                      <Skeleton width="45%" height={22} sx={{ mt: 1 }} />
                      <Skeleton width="100%" height={20} sx={{ mt: 2 }} />
                      <Skeleton width="85%" height={20} />
                      <Skeleton variant="rounded" height={42} sx={{ mt: 3 }} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : filteredHotels.length === 0 ? (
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
              <Building2 size={40} color="#9A6C39" style={{ margin: '0 auto 12px' }} />
              <Typography variant="h4" sx={{ mb: 1 }}>
                {hotels.length === 0 ? 'No Hotels Listed Yet' : 'No Properties Match Your Search'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480, mx: 'auto', mb: 3 }}>
                {hotels.length === 0
                  ? 'New hotels added in the administrator console will appear here automatically.'
                  : 'Try adjusting your destination keywords, city filter, or guest count.'}
              </Typography>
              {hasActiveFilters && (
                <Button variant="contained" onClick={resetFilters}>
                  Show All Hotels
                </Button>
              )}
            </Box>
          ) : (
            <Grid container spacing={3.5}>
              {filteredHotels.map((hotel, index) => (
                <Grid key={hotel.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Card
                    className="reveal-up"
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      animationDelay: `${index * 70}ms`,
                      transition: 'transform 280ms var(--ease-editorial), box-shadow 280ms var(--ease-editorial), border-color 280ms',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: '0 20px 42px rgba(19, 38, 47, 0.12)',
                        borderColor: 'secondary.light',
                      },
                      '&:hover .hotel-card-img': {
                        transform: 'scale(1.04)',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden', bgcolor: 'var(--color-limestone)' }}>
                      <Box
                        component="img"
                        className="hotel-card-img"
                        src={hotel.image}
                        alt={`${hotel.name} in ${hotel.city || 'our portfolio'}`}
                        loading="lazy"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 450ms var(--ease-editorial)',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 14,
                          left: 14,
                          right: 14,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <Chip
                          size="small"
                          icon={<MapPin size={13} />}
                          label={hotel.city || 'Featured'}
                          sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.94)',
                            color: 'primary.main',
                            backdropFilter: 'blur(6px)',
                            fontWeight: 600,
                          }}
                        />
                        <Chip
                          size="small"
                          label={
                            hotel.totalRooms === 0
                              ? 'Rooms Pending'
                              : hotel.availableCount > 0
                                ? `${hotel.availableCount} Available`
                                : 'Currently Full'
                          }
                          sx={{
                            bgcolor: hotel.availableCount > 0 ? 'rgba(30, 126, 90, 0.92)' : 'rgba(19, 38, 47, 0.85)',
                            color: '#FFFFFF',
                            fontWeight: 600,
                          }}
                        />
                      </Box>
                    </Box>

                    <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h4" sx={{ fontSize: '1.65rem', mb: 0.75 }}>
                        {hotel.name}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', mb: 1.5 }}>
                        <MapPin size={15} color="#9A6C39" />
                        <Typography variant="body2" noWrap>
                          {[hotel.address, hotel.city].filter(Boolean).join(', ') || 'Central Location'}
                        </Typography>
                      </Box>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mb: 2,
                          lineHeight: 1.65,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {hotel.description || 'Thoughtfully appointed suites and attentive service in a welcoming urban setting.'}
                      </Typography>

                      {/* Room Categories & Capacity */}
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2.5 }}>
                        {hotel.roomTypes.slice(0, 3).map((type) => (
                          <Chip
                            key={type}
                            size="small"
                            label={type}
                            sx={{
                              bgcolor: 'var(--color-limestone)',
                              color: 'text.primary',
                              fontSize: '0.75rem',
                            }}
                          />
                        ))}
                        {hotel.maxCapacity > 0 && (
                          <Chip
                            size="small"
                            icon={<Users size={12} />}
                            label={`Up to ${hotel.maxCapacity}`}
                            sx={{
                              bgcolor: 'var(--color-brass-100)',
                              color: 'secondary.dark',
                              fontSize: '0.75rem',
                            }}
                          />
                        )}
                      </Stack>

                      <Box
                        sx={{
                          mt: 'auto',
                          pt: 2,
                          borderTop: '1px solid',
                          borderColor: 'divider',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                        }}
                      >
                        <Box>
                          {hotel.minPrice !== null ? (
                            <>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Starting from
                              </Typography>
                              <Typography variant="h6" className="tabular-nums" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                                ${hotel.minPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                                  {' '}/ night
                                </Typography>
                              </Typography>
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              View property
                            </Typography>
                          )}
                        </Box>

                        <Button
                          component={Link}
                          to={`/hotel/${hotel.id}`}
                          state={buildHotelLinkState()}
                          variant="contained"
                          color="primary"
                          endIcon={<ArrowRight size={16} />}
                        >
                          View Rooms
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {!loading && hotels.length > 0 && (
            <Box sx={{ mt: 5, textAlign: 'center' }}>
              <Button
                component={Link}
                to="/hotels"
                variant="outlined"
                size="large"
                endIcon={<ArrowRight size={17} />}
                sx={{ px: 3.5 }}
              >
                Explore All Properties & Advanced Filters
              </Button>
            </Box>
          )}
        </Container>
      </Box>

      {/* =========================================
          CURATED SPACES & HOSPITALITY EXPERIENCE
          ========================================= */}
      <Box sx={{ bgcolor: 'var(--color-limestone)', py: { xs: 7, md: 10 }, borderTop: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', maxWidth: 660, mx: 'auto', mb: 6 }}>
            <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.16em' }}>
              THE STAY EXPERIENCE
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, mt: 0.5 }}>
              Designed Around Rest & Simplicity
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.25 }}>
              Every detail—from room discovery to final confirmation—is crafted to feel calm, transparent, and welcoming.
            </Typography>
          </Box>

          <Grid container spacing={3.5}>
            {CURATED_EXPERIENCES.map((item) => (
              <Grid key={item.title} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: '100%', overflow: 'hidden' }}>
                  <Box sx={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
                    <Box
                      component="img"
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="caption" sx={{ color: 'secondary.dark', fontWeight: 700, letterSpacing: '0.12em' }}>
                      {item.eyebrow}
                    </Typography>
                    <Typography variant="h4" sx={{ fontSize: '1.55rem', mt: 0.75, mb: 1 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                      {item.copy}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* =========================================
          GUEST ACCOUNT / BOOKING CALLOUT
          ========================================= */}
      <Box sx={{ py: { xs: 7, md: 9 } }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              p: { xs: 4, md: 6 },
              borderRadius: 5,
              bgcolor: 'primary.main',
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'flex-start', md: 'center' },
              justifyContent: 'space-between',
              gap: 4,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ maxWidth: 620 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5, color: '#E4C196' }}>
                <CheckCircle2 size={18} />
                <Typography variant="overline" sx={{ letterSpacing: '0.14em', fontWeight: 700 }}>
                  {userName ? `WELCOME BACK, ${userName.toUpperCase()}` : 'PERSONALIZED RESERVATIONS'}
                </Typography>
              </Stack>
              <Typography variant="h3" sx={{ fontSize: { xs: '1.9rem', md: '2.5rem' }, color: '#FFFFFF', mb: 1.5 }}>
                {userName ? 'Manage Your Upcoming Stays Effortlessly' : 'Ready to Reserve Your Next Stay?'}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(250, 248, 245, 0.8)', lineHeight: 1.65 }}>
                {userName
                  ? 'Review active reservations, complete pending payments, or update your guest profile in one place.'
                  : 'Create an account to keep track of upcoming stays, complete bookings seamlessly, and manage your reservations anytime.'}
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' } }}>
              {userName ? (
                <>
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    startIcon={<Calendar size={17} />}
                    onClick={() => navigate('/my-bookings')}
                  >
                    My Bookings
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/profile')}
                    sx={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.35)', '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' } }}
                  >
                    Guest Profile
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    component={Link}
                    to="/register"
                    variant="contained"
                    color="secondary"
                    size="large"
                  >
                    Create Account
                  </Button>
                  <Button
                    component={Link}
                    to="/login"
                    variant="outlined"
                    size="large"
                    sx={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.35)', '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' } }}
                  >
                    Sign In
                  </Button>
                </>
              )}
            </Stack>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
