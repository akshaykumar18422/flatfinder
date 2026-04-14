const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const IMAGE_1 = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80';
const IMAGE_2 = 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&q=80';
const IMAGE_3 = 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80';

const isMemoryStoreEnabled = () => process.env.USE_MEMORY_STORE === 'true';

const createId = (prefix) => `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
const now = () => new Date().toISOString();
const clone = (value) => JSON.parse(JSON.stringify(value));
const sortNewestFirst = (left, right) => new Date(right.createdAt) - new Date(left.createdAt);

const publicUserFields = (user) => {
  if (!user) {
    return null;
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

const getState = () => {
  if (!global.__flatfinderMemoryState) {
    const createdAt = now();
    const adminId = createId('usr');
    const ownerId = createId('usr');

    global.__flatfinderMemoryState = {
      users: [
        {
          _id: adminId,
          name: 'Demo Admin',
          email: 'admin@flatfinder.demo',
          phone: '+91 90000 00000',
          role: 'admin',
          passwordHash: bcrypt.hashSync('admin1234', 10),
          createdAt,
          updatedAt: createdAt,
        },
        {
          _id: ownerId,
          name: 'Demo Owner',
          email: 'owner@flatfinder.demo',
          phone: '+91 98765 43210',
          role: 'user',
          passwordHash: bcrypt.hashSync('demo1234', 10),
          createdAt,
          updatedAt: createdAt,
        },
      ],
      flats: [
        {
          _id: createId('flt'),
          title: 'Sunny 2BHK in Andheri West',
          description: 'Bright apartment with a balcony, modern kitchen, and easy metro access.',
          price: 32000,
          location: 'Andheri West',
          city: 'Mumbai',
          bedrooms: 2,
          bathrooms: 2,
          area: 940,
          amenities: ['WiFi', 'Parking', 'Lift', 'Power Backup'],
          images: [IMAGE_1],
          available: true,
          owner: ownerId,
          type: 'apartment',
          createdAt,
          updatedAt: createdAt,
        },
        {
          _id: createId('flt'),
          title: 'Modern Studio near Koramangala',
          description: 'Compact furnished studio ideal for professionals with cafes and offices nearby.',
          price: 21000,
          location: 'Koramangala',
          city: 'Bengaluru',
          bedrooms: 1,
          bathrooms: 1,
          area: 540,
          amenities: ['Furnished', 'Security', 'WiFi'],
          images: [IMAGE_2],
          available: true,
          owner: ownerId,
          type: 'studio',
          createdAt,
          updatedAt: createdAt,
        },
        {
          _id: createId('flt'),
          title: 'Family 3BHK in Viman Nagar',
          description: 'Spacious family home with natural light, covered parking, and gated-community access.',
          price: 38000,
          location: 'Viman Nagar',
          city: 'Pune',
          bedrooms: 3,
          bathrooms: 2,
          area: 1280,
          amenities: ['Gym', 'Parking', 'Security', 'Clubhouse'],
          images: [IMAGE_3],
          available: true,
          owner: ownerId,
          type: 'apartment',
          createdAt,
          updatedAt: createdAt,
        },
      ],
      bookings: [],
    };
  }

  return global.__flatfinderMemoryState;
};

const findUserByEmail = (email) => getState().users.find((user) => user.email === String(email).toLowerCase());
const findUserById = (id) => getState().users.find((user) => user._id === id);
const findFlatById = (id) => getState().flats.find((flat) => flat._id === id);
const findBookingById = (id) => getState().bookings.find((booking) => booking._id === id);

const hydrateFlat = (flat) => {
  if (!flat) {
    return null;
  }

  return {
    ...clone(flat),
    owner: publicUserFields(findUserById(flat.owner)),
  };
};

const hydrateBooking = (booking) => {
  if (!booking) {
    return null;
  }

  const flat = findFlatById(booking.flat);
  const user = findUserById(booking.user);

  return {
    ...clone(booking),
    flat: flat
      ? {
          _id: flat._id,
          title: flat.title,
          location: flat.location,
          price: flat.price,
          city: flat.city,
          images: flat.images,
        }
      : null,
    user: user ? publicUserFields(user) : null,
  };
};

const createUser = ({ name, email, password, phone, role = 'user' }) => {
  const timestamp = now();
  const user = {
    _id: createId('usr'),
    name,
    email: String(email).toLowerCase(),
    phone: phone || '',
    role,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  getState().users.push(user);
  return publicUserFields(user);
};

const updateUser = (id, updates) => {
  const user = findUserById(id);

  if (!user) {
    return null;
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.email !== undefined) user.email = String(updates.email).toLowerCase();
  if (updates.phone !== undefined) user.phone = updates.phone;
  if (updates.password) user.passwordHash = bcrypt.hashSync(updates.password, 10);
  user.updatedAt = now();

  return publicUserFields(user);
};

const deleteUser = (id) => {
  const state = getState();
  const userIndex = state.users.findIndex((user) => user._id === id);

  if (userIndex === -1) {
    return false;
  }

  state.users.splice(userIndex, 1);
  state.flats = state.flats.filter((flat) => flat.owner !== id);
  state.bookings = state.bookings.filter((booking) => booking.user !== id);
  return true;
};

const listUsers = () => getState().users.map((user) => publicUserFields(user)).sort(sortNewestFirst);

const matchUserPassword = async (id, enteredPassword) => {
  const user = findUserById(id);

  if (!user) {
    return false;
  }

  return bcrypt.compare(enteredPassword, user.passwordHash);
};

const createFlat = (input) => {
  const timestamp = now();
  const flat = {
    _id: createId('flt'),
    title: input.title,
    description: input.description,
    price: Number(input.price),
    location: input.location,
    city: input.city,
    bedrooms: Number(input.bedrooms),
    bathrooms: Number(input.bathrooms),
    area: Number(input.area),
    amenities: input.amenities || [],
    images: input.images || [],
    available: input.available !== undefined ? Boolean(input.available) : true,
    owner: input.owner,
    type: input.type || 'apartment',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  getState().flats.push(flat);
  return hydrateFlat(flat);
};

const updateFlat = (id, updates) => {
  const flat = findFlatById(id);

  if (!flat) {
    return null;
  }

  Object.assign(flat, {
    ...updates,
    price: updates.price !== undefined ? Number(updates.price) : flat.price,
    bedrooms: updates.bedrooms !== undefined ? Number(updates.bedrooms) : flat.bedrooms,
    bathrooms: updates.bathrooms !== undefined ? Number(updates.bathrooms) : flat.bathrooms,
    area: updates.area !== undefined ? Number(updates.area) : flat.area,
    available: updates.available !== undefined ? Boolean(updates.available) : flat.available,
    amenities: updates.amenities !== undefined ? updates.amenities : flat.amenities,
    images: updates.images !== undefined ? updates.images : flat.images,
    updatedAt: now(),
  });

  return hydrateFlat(flat);
};

const deleteFlat = (id) => {
  const state = getState();
  const flatIndex = state.flats.findIndex((flat) => flat._id === id);

  if (flatIndex === -1) {
    return false;
  }

  state.flats.splice(flatIndex, 1);
  state.bookings = state.bookings.filter((booking) => booking.flat !== id);
  return true;
};

const listFlats = (filter = {}) => {
  return getState().flats
    .filter((flat) => {
      if (filter.city && !flat.city.toLowerCase().includes(filter.city.toLowerCase())) return false;
      if (filter.bedrooms && flat.bedrooms !== Number(filter.bedrooms)) return false;
      if (filter.type && flat.type !== filter.type) return false;
      if (filter.available !== undefined && flat.available !== (filter.available === 'true')) return false;
      if (filter.minPrice && flat.price < Number(filter.minPrice)) return false;
      if (filter.maxPrice && flat.price > Number(filter.maxPrice)) return false;
      return true;
    })
    .sort(sortNewestFirst)
    .map(hydrateFlat);
};

const listFlatsByOwner = (ownerId) => {
  return getState().flats
    .filter((flat) => flat.owner === ownerId)
    .sort(sortNewestFirst)
    .map(hydrateFlat);
};

const createBooking = (input) => {
  const timestamp = now();
  const booking = {
    _id: createId('bok'),
    flat: input.flat,
    user: input.user,
    startDate: new Date(input.startDate).toISOString(),
    endDate: new Date(input.endDate).toISOString(),
    totalPrice: Number(input.totalPrice),
    status: input.status || 'pending',
    message: input.message || '',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  getState().bookings.push(booking);
  return hydrateBooking(booking);
};

const updateBooking = (id, updates) => {
  const booking = findBookingById(id);

  if (!booking) {
    return null;
  }

  Object.assign(booking, updates, { updatedAt: now() });
  return hydrateBooking(booking);
};

const listBookingsForUser = (userId) => {
  return getState().bookings
    .filter((booking) => booking.user === userId)
    .sort(sortNewestFirst)
    .map(hydrateBooking);
};

const listBookings = () => getState().bookings.sort(sortNewestFirst).map(hydrateBooking);

module.exports = {
  createBooking,
  createFlat,
  createUser,
  deleteFlat,
  deleteUser,
  findBookingById,
  findFlatById,
  findUserByEmail,
  findUserById,
  hydrateBooking,
  hydrateFlat,
  isMemoryStoreEnabled,
  listBookings,
  listBookingsForUser,
  listFlats,
  listFlatsByOwner,
  listUsers,
  matchUserPassword,
  publicUserFields,
  updateBooking,
  updateFlat,
  updateUser,
};
