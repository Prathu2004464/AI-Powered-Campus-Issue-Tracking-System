
const campusLatitude = Number(process.env.CAMPUS_LATITUDE);
const campusLongitude = Number(process.env.CAMPUS_LONGITUDE);
const campusRadius = Number(
  process.env.CAMPUS_RADIUS_METERS ?? 500
);

export function verifyCampusLocation(
  latitude: number,
  longitude: number
) {
  if (
    !Number.isFinite(campusLatitude) ||
    !Number.isFinite(campusLongitude) ||
    !Number.isFinite(campusRadius) ||
    campusLatitude < -90 ||
    campusLatitude > 90 ||
    campusLongitude < -180 ||
    campusLongitude > 180 ||
    campusRadius <= 0
  ) {
    throw new Error("Invalid campus GPS configuration");
  }

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid submitted GPS coordinates");
  }

  const radians = (degrees: number) =>
    (degrees * Math.PI) / 180;

  const dLat = radians(latitude - campusLatitude);
  const dLng = radians(longitude - campusLongitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(campusLatitude)) *
      Math.cos(radians(latitude)) *
      Math.sin(dLng / 2) ** 2;

  const distanceMeters =
    6371000 *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return {
    verified: distanceMeters <= campusRadius,
    distanceMeters: Math.round(distanceMeters),
  };
}
