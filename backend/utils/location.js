const EARTH_RADIUS_M = 6371000;
const MAX_ACCURACY_M = 1000; // beyond this the reading is too vague to trust

const toRad = (deg) => (deg * Math.PI) / 180;

const distanceMeters = (lat1, lng1, lat2, lng2) => {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
};

export const checkLocation = ({ latitude, longitude, accuracy }) => {
  const campusLat = Number(process.env.CAMPUS_LATITUDE);
  const campusLng = Number(process.env.CAMPUS_LONGITUDE);
  const radius = Number(process.env.CAMPUS_RADIUS_METERS) || 300;

  if (!Number.isFinite(campusLat) || !Number.isFinite(campusLng)) {
    return { ok: false, message: "Campus location is not configured" };
  }

  const valid =
    typeof latitude === "number" && Math.abs(latitude) <= 90 &&
    typeof longitude === "number" && Math.abs(longitude) <= 180 &&
    typeof accuracy === "number" && accuracy >= 0;

  if (!valid) {
    return { ok: false, message: "Your location is required to check in" };
  }

  if (accuracy > MAX_ACCURACY_M) {
    return {
      ok: false,
      message:
        "Your location is not precise enough. Turn on location services or try from your phone.",
    };
  }

  const distance = distanceMeters(latitude, longitude, campusLat, campusLng);

  if (distance > radius) {
    return {
      ok: false,
      message: `You appear to be about ${Math.round(distance)} m from campus. You must be within ${radius} m to check in.`,
    };
  }

  return {
    ok: true,
    details: {
      latitude,
      longitude,
      accuracy,
      distanceMeters: Math.round(distance),
    },
  };
};