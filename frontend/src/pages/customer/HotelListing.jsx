import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Container,
  Divider,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Building2,
  Calendar,
  ChevronLeft,
  Compass,
  DoorOpen,
  LayoutGrid,
  List as ListIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import api from '../../api/api';
import { getHotelImage } from '../../utils/hotelMedia';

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

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Available First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

function FilterPanel({
  cities,
  selectedCity,
  onCityChange,
  roomTypes,
  selectedType,
  onTypeChange,
  priceBounds,
  effectivePriceRange,
  onPriceChange,
  guests,
  onGuestsChange,
  availableOnly,
  onAvailableOnlyChange,
  hasActiveFilters,
  onReset,
}) {
  const sliderDisabled = priceBounds[0] >= priceBounds[1];

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h5" sx={{ fontSize: '1.25rem' }}>
          Filter Properties
        </Typography>
        {hasActiveFilters && (
          <Button size="small" onClick={onReset} startIcon={<X size={14} />}>
            Reset
          </Button>
        )}
      </Box>

      <Divider />

      {/* Availability Toggle */}
      <Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={availableOnly}
              onChange={(e) => onAvailableOnlyChange(e.target.checked)}
              color="secondary"
            />
          }
          label={
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Available rooms only
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Hide fully booked or pending hotels
              </Typography>
            </Box>
          }
        />
      </Box>

      <Divider />

      {/* City Filter */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Destination City
        </Typography>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            label="All Cities"
            onClick={() => onCityChange('all')}
            variant={selectedCity === 'all' ? 'filled' : 'outlined'}
            color={selectedCity === 'all' ? 'primary' : 'default'}
            sx={{ cursor: 'pointer' }}
          />
          {cities.map((d) => (
            <Chip
              key={d.city}
              size="small"
              icon={<Compass size={12} />}
              label={`${d.city} (${d.count})`}
              onClick={() => onCityChange(d.city)}
              variant={selectedCity.toLowerCase() === d.city.toLowerCase() ? 'filled' : 'outlined'}
              color={selectedCity.toLowerCase() === d.city.toLowerCase() ? 'primary' : 'default'}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Stack>
      </Box>

      <Divider />

      {/* Nightly Price Range */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Nightly Rate
          </Typography>
          <Typography variant="caption" className="tabular-nums" color="text.secondary" sx={{ fontWeight: 600 }}>
            ${effectivePriceRange[0]} – ${effectivePriceRange[1]}
          </Typography>
        </Box>
        <Box sx={{ px: 1 }}>
          <Slider
            value={effectivePriceRange}
            onChange={(_, value) => onPriceChange(value)}
            min={priceBounds[0]}
            max={sliderDisabled ? priceBounds[0] + 100 : priceBounds[1]}
            disabled={sliderDisabled}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `$${v}`}
            color="secondary"
            aria-label="Nightly room rate range"
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.secondary" className="tabular-nums">
            ${priceBounds[0]}
          </Typography>
          <Typography variant="caption" color="text.secondary" className="tabular-nums">
            ${priceBounds[1]}
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* Room Type Filter */}
      {roomTypes.length > 0 && (
        <>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
              Room Category
            </Typography>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                label="Any Type"
                onClick={() => onTypeChange('all')}
                variant={selectedType === 'all' ? 'filled' : 'outlined'}
                color={selectedType === 'all' ? 'primary' : 'default'}
                sx={{ cursor: 'pointer' }}
              />
              {roomTypes.map((type) => (
                <Chip
                  key={type}
                  size="small"
                  label={type}
                  onClick={() => onTypeChange(type)}
                  variant={selectedType.toLowerCase() === type.toLowerCase() ? 'filled' : 'outlined'}
                  color={selectedType.toLowerCase() === type.toLowerCase() ? 'primary' : 'default'}
                  sx={{ cursor: 'pointer' }}
                />
              ))}
            </Stack>
          </Box>
          <Divider />
        </>
      )}

      {/* Minimum Guest Capacity */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
          Minimum Guest Capacity
        </Typography>
        <TextField
          select
          fullWidth
          size="small"
          value={guests}
          onChange={(e) => onGuestsChange(Number(e.target.value))}
          aria-label="Minimum guest capacity"
        >
          {[1, 2, 3, 4, 6].map((n) => (
            <MenuItem key={n} value={n}>
              {n} {n === 1 ? 'Guest' : 'Guests'}+
            </MenuItem>
          ))}
        </TextField>
      </Box>
    </Stack>
  );
}

export default function HotelListing() {
  const [searchParams] = useSearchParams();

  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCity, setSelectedCity] = useState(() => searchParams.get('city') || 'all');
  const [checkIn, setCheckIn] = useState(() => searchParams.get('checkIn') || getTodayIso());
  const [checkOut, setCheckOut] = useState(() => searchParams.get('checkOut') || getTomorrowIso());
  const [guests, setGuests] = useState(() => Number(searchParams.get('guests')) || 1);

  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [priceRange, setPriceRange] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [hRes, rRes] = await Promise.all([api.get('/hotels'), api.get('/rooms')]);
      if (!mounted.current) return;
      const h = hRes?.data?.data ?? hRes?.data ?? [];
      const r = rRes?.data?.data ?? rRes?.data ?? [];
      setHotels(Array.isArray(h) ? h : []);
      setRooms(Array.isArray(r) ? r : []);
    } catch (err) {
      console.error('fetchCatalog', err);
      if (mounted.current) {
        setError('Unable to load hotels. Please verify the backend server is running and try again.');
        setHotels([]);
        setRooms([]);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchCatalog();
    return () => {
      mounted.current = false;
    };
  }, [fetchCatalog]);

  const nights = nightsBetween(checkIn, checkOut);

  const enrichedHotels = useMemo(() => {
    const byHotel = new Map();
    rooms.forEach((r) => {
      const hId = Number(r.hotel_id);
      if (!byHotel.has(hId)) byHotel.set(hId, []);
      byHotel.get(hId).push(r);
    });

    return hotels.map((hotel, idx) => {
      const hRooms = byHotel.get(Number(hotel.id)) || [];
      const avail = hRooms.filter((r) => r.status === 'available');
      const prices = hRooms.map((r) => Number(r.price)).filter((p) => Number.isFinite(p) && p > 0);
      const caps = hRooms.map((r) => Number(r.capacity)).filter((c) => Number.isFinite(c) && c > 0);
      const types = [...new Set(hRooms.map((r) => r.type).filter(Boolean))];

      return {
        ...hotel,
        image: getHotelImage(hotel, idx),
        totalRooms: hRooms.length,
        availableCount: avail.length,
        roomPrices: prices,
        minPrice: prices.length ? Math.min(...prices) : null,
        maxPrice: prices.length ? Math.max(...prices) : null,
        maxCapacity: caps.length ? Math.max(...caps) : 0,
        roomTypes: types,
      };
    });
  }, [hotels, rooms]);

  const cities = useMemo(() => {
    const map = new Map();
    enrichedHotels.forEach((h) => {
      const c = (h.city || '').trim();
      if (c) map.set(c, (map.get(c) || 0) + 1);
    });
    return Array.from(map.entries()).map(([city, count]) => ({ city, count }));
  }, [enrichedHotels]);

  const roomTypes = useMemo(() => {
    const set = new Set();
    rooms.forEach((r) => {
      if (r.type) set.add(r.type);
    });
    return Array.from(set).sort();
  }, [rooms]);

  const priceBounds = useMemo(() => {
    const allPrices = enrichedHotels.flatMap((h) => h.roomPrices);
    if (allPrices.length === 0) return [0, 500];
    return [Math.floor(Math.min(...allPrices)), Math.ceil(Math.max(...allPrices))];
  }, [enrichedHotels]);

  const effectivePriceRange = useMemo(() => {
    if (!priceRange) return priceBounds;
    return [
      Math.max(priceBounds[0], Math.min(priceRange[0], priceBounds[1])),
      Math.min(priceBounds[1], Math.max(priceRange[1], priceBounds[0])),
    ];
  }, [priceRange, priceBounds]);

  const isPriceFiltered =
    priceRange !== null &&
    (effectivePriceRange[0] > priceBounds[0] || effectivePriceRange[1] < priceBounds[1]);

  const filteredHotels = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enrichedHotels.filter((h) => {
      if (selectedCity !== 'all' && (h.city || '').toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (q) {
        const haystack = [h.name, h.city, h.address, h.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (selectedType !== 'all') {
        const hasType = h.roomTypes.some((t) => t.toLowerCase() === selectedType.toLowerCase());
        if (!hasType) return false;
      }
      if (Number(guests) > 1 && h.totalRooms > 0 && h.maxCapacity < Number(guests)) {
        return false;
      }
      if (availableOnly && h.availableCount === 0) {
        return false;
      }
      if (isPriceFiltered) {
        if (h.roomPrices.length === 0) return false;
        const inRange = h.roomPrices.some(
          (p) => p >= effectivePriceRange[0] && p <= effectivePriceRange[1]
        );
        if (!inRange) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'recommended') {
        if (b.availableCount !== a.availableCount) return b.availableCount - a.availableCount;
        return (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity);
      }
      if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '');
      if (sortBy === 'price-asc') return (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity);
      if (sortBy === 'price-desc') {
        const pa = a.minPrice ?? -1;
        const pb = b.minPrice ?? -1;
        return pb - pa;
      }
      return 0;
    });

    return list;
  }, [
    enrichedHotels,
    query,
    selectedCity,
    selectedType,
    guests,
    availableOnly,
    isPriceFiltered,
    effectivePriceRange,
    sortBy,
  ]);

  const activeFilterCount = [
    Boolean(query.trim()),
    selectedCity !== 'all',
    selectedType !== 'all',
    Number(guests) > 1,
    availableOnly,
    isPriceFiltered,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const resetFilters = () => {
    setQuery('');
    setSelectedCity('all');
    setSelectedType('all');
    setGuests(1);
    setAvailableOnly(false);
    setPriceRange(null);
  };

  const handleSelectCheckIn = (val) => {
    setCheckIn(val);
    if (checkOut && val && checkOut <= val) {
      const nd = new Date(val);
      nd.setDate(nd.getDate() + 1);
      setCheckOut(nd.toISOString().split('T')[0]);
    }
  };

  const buildLinkState = () => ({ checkIn, checkOut, guests });

  const filterPanelProps = {
    cities,
    selectedCity,
    onCityChange: setSelectedCity,
    roomTypes,
    selectedType,
    onTypeChange: setSelectedType,
    priceBounds,
    effectivePriceRange,
    onPriceChange: setPriceRange,
    guests,
    onGuestsChange: setGuests,
    availableOnly,
    onAvailableOnlyChange: setAvailableOnly,
    hasActiveFilters,
    onReset: resetFilters,
  };

  return (
    <Box component="main" sx={{ flex: 1, minHeight: '80vh' }}>
      {/* Page Header & Search Bar */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: '#FFFFFF',
          pt: { xs: 4, md: 6 },
          pb: { xs: 5, md: 7 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: 0.05,
            backgroundImage: 'radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <Button
            component={Link}
            to="/"
            startIcon={<ChevronLeft size={16} />}
            sx={{
              color: 'rgba(250,248,245,0.75)',
              mb: 2,
              px: 1,
              '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
            }}
          >
            Back to Home
          </Button>

          <Typography variant="overline" sx={{ color: '#E4C196', fontWeight: 700, letterSpacing: '0.16em', display: 'block' }}>
            HOTEL DIRECTORY & SEARCH
          </Typography>
          <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '3rem' }, color: '#FFFFFF', mt: 0.5, mb: 1.25 }}>
            Compare Stays & Live Room Rates
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(250,248,245,0.8)', maxWidth: 620, lineHeight: 1.65 }}>
            Search across destinations, filter by room category or nightly rate, and inspect real-time availability before reserving.
          </Typography>

          {/* Search Summary Bar */}
          <Box
            component="form"
            onSubmit={(e) => e.preventDefault()}
            aria-label="Filter hotel listings"
            sx={{
              mt: 4,
              p: { xs: 2, md: 2.25 },
              borderRadius: { xs: 4, md: 5 },
              bgcolor: 'rgba(255,255,255,0.98)',
              border: '1px solid rgba(228,223,215,0.9)',
              boxShadow: '0 20px 50px rgba(12,24,30,0.3)',
              color: 'text.primary',
            }}
          >
            <Grid container spacing={1.5} alignItems="center">
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Destination or Hotel"
                  placeholder="Search city, hotel name, address..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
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
              <Grid size={{ xs: 6, sm: 4, md: 1.5 }}>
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
              </Grid>
              <Grid size={{ xs: 6, md: 2 }}>
                <TextField
                  select
                  fullWidth
                  label="Sort By"
                  size="small"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <ArrowUpDown size={15} color="#9A6C39" />
                        </InputAdornment>
                      ),
                    },
                  }}
                >
                  {SORT_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Main Content Workbench */}
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Desktop Sticky Filter Sidebar */}
          <Grid size={{ xs: 12, lg: 3 }} sx={{ display: { xs: 'none', lg: 'block' } }}>
            <Box
              sx={{
                position: 'sticky',
                top: 96,
                p: 3,
                borderRadius: 4,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 4px 16px rgba(19, 38, 47, 0.04)',
              }}
            >
              <FilterPanel {...filterPanelProps} />
            </Box>
          </Grid>

          {/* Right Column: Controls, Active Filters & Results */}
          <Grid size={{ xs: 12, lg: 9 }}>
            {/* Results Top Bar */}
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
                <Typography variant="h4" sx={{ fontSize: '1.65rem' }}>
                  {loading
                    ? 'Searching Properties...'
                    : `${filteredHotels.length} ${filteredHotels.length === 1 ? 'Property' : 'Properties'} Found`}
                </Typography>
                {nights > 0 && (
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.5, color: 'text.secondary' }}>
                    <Calendar size={14} color="#9A6C39" />
                    <Typography variant="caption">
                      Comparing for {nights} {nights === 1 ? 'night' : 'nights'} ({checkIn} → {checkOut}) · {guests} {guests === 1 ? 'guest' : 'guests'}
                    </Typography>
                  </Stack>
                )}
              </Box>

              <Stack direction="row" spacing={1.25} alignItems="center">
                {/* Mobile Filters Trigger */}
                <Button
                  variant="outlined"
                  startIcon={<SlidersHorizontal size={16} />}
                  onClick={() => setMobileFiltersOpen(true)}
                  sx={{ display: { xs: 'inline-flex', lg: 'none' } }}
                >
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </Button>

                {/* Desktop View Switcher */}
                <ToggleButtonGroup
                  size="small"
                  value={viewMode}
                  exclusive
                  onChange={(_, val) => { if (val) setViewMode(val); }}
                  aria-label="Listing layout view"
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  <ToggleButton value="list" aria-label="Comparison list view">
                    <ListIcon size={16} />
                  </ToggleButton>
                  <ToggleButton value="grid" aria-label="Grid card view">
                    <LayoutGrid size={16} />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Box>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <Box
                sx={{
                  mb: 3,
                  p: 1.75,
                  borderRadius: 3,
                  bgcolor: 'var(--color-limestone)',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography variant="caption" sx={{ fontWeight: 700, mr: 0.5, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Active:
                  </Typography>
                  {query.trim() && (
                    <Chip size="small" label={`Search: "${query.trim()}"`} onDelete={() => setQuery('')} />
                  )}
                  {selectedCity !== 'all' && (
                    <Chip size="small" label={`City: ${selectedCity}`} onDelete={() => setSelectedCity('all')} />
                  )}
                  {selectedType !== 'all' && (
                    <Chip size="small" label={`Type: ${selectedType}`} onDelete={() => setSelectedType('all')} />
                  )}
                  {Number(guests) > 1 && (
                    <Chip size="small" label={`${guests}+ Guests`} onDelete={() => setGuests(1)} />
                  )}
                  {availableOnly && (
                    <Chip size="small" label="Available Only" onDelete={() => setAvailableOnly(false)} />
                  )}
                  {isPriceFiltered && (
                    <Chip
                      size="small"
                      label={`$${effectivePriceRange[0]}–$${effectivePriceRange[1]}/night`}
                      onDelete={() => setPriceRange(null)}
                    />
                  )}
                </Stack>
                <Button size="small" startIcon={<X size={14} />} onClick={resetFilters}>
                  Clear All
                </Button>
              </Box>
            )}

            {/* Error State */}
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

            {/* Loading State */}
            {loading ? (
              <Stack spacing={2.5}>
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <Grid container>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Skeleton variant="rectangular" height={220} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 8 }}>
                        <CardContent sx={{ p: 3 }}>
                          <Skeleton width="55%" height={34} />
                          <Skeleton width="35%" height={22} sx={{ mt: 1 }} />
                          <Skeleton width="95%" height={20} sx={{ mt: 2 }} />
                          <Skeleton width="75%" height={20} />
                          <Skeleton width={160} height={40} sx={{ mt: 3, borderRadius: 2 }} />
                        </CardContent>
                      </Grid>
                    </Grid>
                  </Card>
                ))}
              </Stack>
            ) : filteredHotels.length === 0 ? (
              /* Empty State */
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
                <Building2 size={44} color="#9A6C39" style={{ margin: '0 auto 14px' }} />
                <Typography variant="h4" sx={{ mb: 1 }}>
                  {hotels.length === 0 ? 'No Hotels Listed Yet' : 'No Properties Match Your Filters'}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480, mx: 'auto', mb: 3 }}>
                  {hotels.length === 0
                    ? 'Properties added in the administrator console will appear here automatically.'
                    : 'Try expanding your nightly price range, removing a city filter, or resetting filters.'}
                </Typography>
                {hasActiveFilters && (
                  <Button variant="contained" onClick={resetFilters}>
                    Show All Properties
                  </Button>
                )}
              </Box>
            ) : viewMode === 'list' ? (
              /* Comparison Horizontal List Cards */
              <Stack spacing={3}>
                {filteredHotels.map((hotel, index) => (
                  <Card
                    key={hotel.id}
                    className="reveal-up"
                    sx={{
                      overflow: 'hidden',
                      animationDelay: `${index * 50}ms`,
                      transition: 'transform 260ms var(--ease-editorial), box-shadow 260ms, border-color 260ms',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: '0 16px 36px rgba(19, 38, 47, 0.1)',
                        borderColor: 'secondary.light',
                      },
                      '&:hover .listing-img': { transform: 'scale(1.04)' },
                    }}
                  >
                    <Grid container>
                      {/* Left Media */}
                      <Grid size={{ xs: 12, sm: 5, md: 4.25 }}>
                        <Box
                          sx={{
                            position: 'relative',
                            height: { xs: 220, sm: '100%' },
                            minHeight: { sm: 240 },
                            overflow: 'hidden',
                            bgcolor: 'var(--color-limestone)',
                          }}
                        >
                          <Box
                            component="img"
                            className="listing-img"
                            src={hotel.image}
                            alt={`${hotel.name} in ${hotel.city || 'our collection'}`}
                            loading="lazy"
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transition: 'transform 450ms var(--ease-editorial)',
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
                              position: 'absolute',
                              top: 12,
                              left: 12,
                              bgcolor: hotel.availableCount > 0 ? 'rgba(30, 126, 90, 0.92)' : 'rgba(19, 38, 47, 0.85)',
                              color: '#FFFFFF',
                              fontWeight: 700,
                            }}
                          />
                        </Box>
                      </Grid>

                      {/* Right Info & Pricing */}
                      <Grid size={{ xs: 12, sm: 7, md: 7.75 }}>
                        <CardContent sx={{ p: { xs: 2.5, md: 3.25 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, mb: 1 }}>
                            <Box>
                              <Typography variant="h4" sx={{ fontSize: '1.6rem', mb: 0.5 }}>
                                {hotel.name}
                              </Typography>
                              <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary">
                                <MapPin size={15} color="#9A6C39" />
                                <Typography variant="body2">
                                  {[hotel.address, hotel.city].filter(Boolean).join(', ') || 'Central Location'}
                                </Typography>
                              </Stack>
                            </Box>
                          </Box>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              my: 1.5,
                              lineHeight: 1.65,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {hotel.description || 'Thoughtfully appointed suites and attentive hospitality in a welcoming setting.'}
                          </Typography>

                          {/* Specs */}
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                            {hotel.roomTypes.map((type) => (
                              <Chip
                                key={type}
                                size="small"
                                label={type}
                                sx={{ bgcolor: 'var(--color-limestone)', fontSize: '0.75rem' }}
                              />
                            ))}
                            {hotel.totalRooms > 0 && (
                              <Chip
                                size="small"
                                icon={<DoorOpen size={12} />}
                                label={`${hotel.totalRooms} ${hotel.totalRooms === 1 ? 'Room' : 'Rooms'} Total`}
                                sx={{ bgcolor: 'var(--color-limestone)', fontSize: '0.75rem' }}
                              />
                            )}
                            {hotel.maxCapacity > 0 && (
                              <Chip
                                size="small"
                                icon={<Users size={12} />}
                                label={`Up to ${hotel.maxCapacity} Guests`}
                                sx={{ bgcolor: 'var(--color-brass-100)', color: 'secondary.dark', fontSize: '0.75rem' }}
                              />
                            )}
                          </Stack>

                          {/* Footer: Price & Actions */}
                          <Box
                            sx={{
                              mt: 'auto',
                              pt: 2,
                              borderTop: '1px solid',
                              borderColor: 'divider',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 2,
                            }}
                          >
                            <Box>
                              {hotel.minPrice !== null ? (
                                <>
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Starting rate
                                  </Typography>
                                  <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                                    ${hotel.minPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                    <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                                      {' '}/ night
                                    </Typography>
                                  </Typography>
                                  {nights > 0 && (
                                    <Typography variant="caption" color="text.secondary" className="tabular-nums">
                                      Est. ${(hotel.minPrice * nights).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} for {nights} {nights === 1 ? 'night' : 'nights'}
                                    </Typography>
                                  )}
                                </>
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  Rates available inside
                                </Typography>
                              )}
                            </Box>

                            <Stack direction="row" spacing={1.25}>
                              <Button
                                component={Link}
                                to={`/hotel/${hotel.id}`}
                                state={buildLinkState()}
                                variant="outlined"
                                color="primary"
                              >
                                View Details
                              </Button>
                              <Button
                                component={Link}
                                to={`/hotel/${hotel.id}#rooms`}
                                state={buildLinkState()}
                                variant="contained"
                                color="primary"
                                endIcon={<ArrowRight size={16} />}
                              >
                                {hotel.availableCount > 0 ? 'Select Room' : 'Check Rooms'}
                              </Button>
                            </Stack>
                          </Box>
                        </CardContent>
                      </Grid>
                    </Grid>
                  </Card>
                ))}
              </Stack>
            ) : (
              /* Grid Card View */
              <Grid container spacing={3}>
                {filteredHotels.map((hotel, index) => (
                  <Grid key={hotel.id} size={{ xs: 12, sm: 6 }}>
                    <Card
                      className="reveal-up"
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        animationDelay: `${index * 50}ms`,
                        transition: 'transform 260ms var(--ease-editorial), box-shadow 260ms, border-color 260ms',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 18px 40px rgba(19, 38, 47, 0.12)',
                          borderColor: 'secondary.light',
                        },
                        '&:hover .listing-grid-img': { transform: 'scale(1.04)' },
                      }}
                    >
                      <Box sx={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', bgcolor: 'var(--color-limestone)' }}>
                        <Box
                          component="img"
                          className="listing-grid-img"
                          src={hotel.image}
                          alt={`${hotel.name} in ${hotel.city || 'our collection'}`}
                          loading="lazy"
                          sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 450ms var(--ease-editorial)' }}
                        />
                        <Box sx={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                          <Chip
                            size="small"
                            icon={<MapPin size={12} />}
                            label={hotel.city || 'Featured'}
                            sx={{ bgcolor: 'rgba(255,255,255,0.94)', color: 'primary.main', fontWeight: 600 }}
                          />
                          <Chip
                            size="small"
                            label={hotel.availableCount > 0 ? `${hotel.availableCount} Available` : hotel.totalRooms === 0 ? 'Rooms Pending' : 'Currently Full'}
                            sx={{ bgcolor: hotel.availableCount > 0 ? 'rgba(30,126,90,0.92)' : 'rgba(19,38,47,0.85)', color: '#FFF', fontWeight: 700 }}
                          />
                        </Box>
                      </Box>

                      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h4" sx={{ fontSize: '1.5rem', mb: 0.5 }}>
                          {hotel.name}
                        </Typography>
                        <Stack direction="row" spacing={0.75} alignItems="center" color="text.secondary" sx={{ mb: 1.5 }}>
                          <MapPin size={14} color="#9A6C39" />
                          <Typography variant="body2" noWrap>
                            {[hotel.address, hotel.city].filter(Boolean).join(', ') || 'Central Location'}
                          </Typography>
                        </Stack>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mb: 2, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                        >
                          {hotel.description || 'Thoughtfully appointed suites and attentive service.'}
                        </Typography>
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2.5 }}>
                          {hotel.roomTypes.slice(0, 3).map((t) => (
                            <Chip key={t} size="small" label={t} sx={{ bgcolor: 'var(--color-limestone)', fontSize: '0.74rem' }} />
                          ))}
                          {hotel.maxCapacity > 0 && (
                            <Chip
                              size="small"
                              icon={<Users size={12} />}
                              label={`Up to ${hotel.maxCapacity}`}
                              sx={{ bgcolor: 'var(--color-brass-100)', color: 'secondary.dark', fontSize: '0.74rem' }}
                            />
                          )}
                        </Stack>
                        <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
                          <Box>
                            {hotel.minPrice !== null ? (
                              <>
                                <Typography variant="caption" color="text.secondary" display="block">From</Typography>
                                <Typography variant="h6" className="tabular-nums" sx={{ fontWeight: 700 }}>
                                  ${hotel.minPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                  <Typography component="span" variant="caption" color="text.secondary"> / night</Typography>
                                </Typography>
                              </>
                            ) : (
                              <Typography variant="body2" color="text.secondary">View property</Typography>
                            )}
                          </Box>
                          <Button
                            component={Link}
                            to={`/hotel/${hotel.id}`}
                            state={buildLinkState()}
                            variant="contained"
                            color="primary"
                            endIcon={<ArrowRight size={15} />}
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
          </Grid>
        </Grid>
      </Container>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="left"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: 310,
              p: 3,
              bgcolor: 'background.default',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: '0.14em', color: 'secondary.dark' }}>
            SEARCH FILTERS
          </Typography>
          <IconButton aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)}>
            <X size={18} />
          </IconButton>
        </Box>
        <FilterPanel {...filterPanelProps} />
        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 4 }}
          onClick={() => setMobileFiltersOpen(false)}
        >
          Show {filteredHotels.length} {filteredHotels.length === 1 ? 'Property' : 'Properties'}
        </Button>
      </Drawer>
    </Box>
  );
}
