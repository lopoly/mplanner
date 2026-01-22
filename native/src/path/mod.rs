//! Path planning algorithms

use napi::bindgen_prelude::*;
use napi_derive::napi;

/// A geographic coordinate point
#[napi(object)]
#[derive(Debug, Clone, Copy)]
pub struct GeoPoint {
    /// Latitude in degrees
    pub latitude: f64,
    /// Longitude in degrees
    pub longitude: f64,
    /// Altitude in meters
    pub altitude: f64,
}

/// Calculate the distance between two points using the Haversine formula
#[napi]
pub fn haversine_distance(p1: GeoPoint, p2: GeoPoint) -> f64 {
    const EARTH_RADIUS: f64 = 6371000.0; // meters

    let lat1 = p1.latitude.to_radians();
    let lat2 = p2.latitude.to_radians();
    let dlat = (p2.latitude - p1.latitude).to_radians();
    let dlon = (p2.longitude - p1.longitude).to_radians();

    let a = (dlat / 2.0).sin().powi(2) + lat1.cos() * lat2.cos() * (dlon / 2.0).sin().powi(2);

    let c = 2.0 * a.sqrt().asin();

    EARTH_RADIUS * c
}

/// Calculate the bearing from point 1 to point 2
#[napi]
pub fn calculate_bearing(p1: GeoPoint, p2: GeoPoint) -> f64 {
    let lat1 = p1.latitude.to_radians();
    let lat2 = p2.latitude.to_radians();
    let dlon = (p2.longitude - p1.longitude).to_radians();

    let y = dlon.sin() * lat2.cos();
    let x = lat1.cos() * lat2.sin() - lat1.sin() * lat2.cos() * dlon.cos();

    let bearing = y.atan2(x).to_degrees();
    (bearing + 360.0) % 360.0
}

/// Calculate a point at a given distance and bearing from a start point
#[napi]
pub fn destination_point(start: GeoPoint, distance: f64, bearing: f64) -> GeoPoint {
    const EARTH_RADIUS: f64 = 6371000.0;

    let lat1 = start.latitude.to_radians();
    let lon1 = start.longitude.to_radians();
    let bearing_rad = bearing.to_radians();
    let angular_dist = distance / EARTH_RADIUS;

    let lat2 =
        (lat1.sin() * angular_dist.cos() + lat1.cos() * angular_dist.sin() * bearing_rad.cos())
            .asin();

    let lon2 = lon1
        + (bearing_rad.sin() * angular_dist.sin() * lat1.cos())
            .atan2(angular_dist.cos() - lat1.sin() * lat2.sin());

    GeoPoint {
        latitude: lat2.to_degrees(),
        longitude: lon2.to_degrees(),
        altitude: start.altitude,
    }
}

/// Calculate the total distance of a path
#[napi]
pub fn path_distance(points: Vec<GeoPoint>) -> f64 {
    if points.len() < 2 {
        return 0.0;
    }

    points
        .windows(2)
        .map(|w| haversine_distance(w[0], w[1]))
        .sum()
}

/// Simplify a path using the Douglas-Peucker algorithm
#[napi]
pub fn simplify_path(points: Vec<GeoPoint>, epsilon: f64) -> Vec<GeoPoint> {
    if points.len() < 3 {
        return points;
    }

    douglas_peucker(&points, epsilon)
}

fn douglas_peucker(points: &[GeoPoint], epsilon: f64) -> Vec<GeoPoint> {
    if points.len() < 3 {
        return points.to_vec();
    }

    let mut max_dist = 0.0;
    let mut max_idx = 0;

    let start = points[0];
    let end = points[points.len() - 1];

    for (i, point) in points.iter().enumerate().skip(1).take(points.len() - 2) {
        let dist = perpendicular_distance(*point, start, end);
        if dist > max_dist {
            max_dist = dist;
            max_idx = i;
        }
    }

    if max_dist > epsilon {
        let mut result1 = douglas_peucker(&points[..=max_idx], epsilon);
        let result2 = douglas_peucker(&points[max_idx..], epsilon);

        result1.pop(); // Remove duplicate point
        result1.extend(result2);
        result1
    } else {
        vec![start, end]
    }
}

fn perpendicular_distance(point: GeoPoint, line_start: GeoPoint, line_end: GeoPoint) -> f64 {
    // Convert to local Cartesian coordinates for simplicity
    let dx = line_end.longitude - line_start.longitude;
    let dy = line_end.latitude - line_start.latitude;

    if dx == 0.0 && dy == 0.0 {
        return haversine_distance(point, line_start);
    }

    let t = ((point.longitude - line_start.longitude) * dx
        + (point.latitude - line_start.latitude) * dy)
        / (dx * dx + dy * dy);

    let t = t.clamp(0.0, 1.0);

    let closest = GeoPoint {
        latitude: line_start.latitude + t * dy,
        longitude: line_start.longitude + t * dx,
        altitude: line_start.altitude,
    };

    haversine_distance(point, closest)
}

/// Generate a survey grid pattern for an area
#[napi]
pub fn generate_survey_grid(
    corners: Vec<GeoPoint>,
    line_spacing: f64,
    angle: f64,
) -> Vec<GeoPoint> {
    if corners.len() < 3 {
        return vec![];
    }

    // TODO: Implement full survey grid generation
    // This is a placeholder that returns a simple back-and-forth pattern

    let mut waypoints = Vec::new();

    // Find bounding box
    let min_lat = corners.iter().map(|p| p.latitude).fold(f64::MAX, f64::min);
    let max_lat = corners.iter().map(|p| p.latitude).fold(f64::MIN, f64::max);
    let min_lon = corners.iter().map(|p| p.longitude).fold(f64::MAX, f64::min);
    let max_lon = corners.iter().map(|p| p.longitude).fold(f64::MIN, f64::max);

    // Average altitude
    let avg_alt = corners.iter().map(|p| p.altitude).sum::<f64>() / corners.len() as f64;

    // Generate grid lines
    let spacing_deg = line_spacing / 111000.0; // Approximate meters to degrees
    let mut lat = min_lat;
    let mut reverse = false;

    while lat <= max_lat {
        if reverse {
            waypoints.push(GeoPoint {
                latitude: lat,
                longitude: min_lon,
                altitude: avg_alt,
            });
        } else {
            waypoints.push(GeoPoint {
                latitude: lat,
                longitude: max_lon,
                altitude: avg_alt,
            });
        }
        reverse = !reverse;
        lat += spacing_deg;
    }

    waypoints
}
