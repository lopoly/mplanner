//! Geofence calculations and validation

use napi::bindgen_prelude::*;
use napi_derive::napi;

use crate::path::GeoPoint;

/// Geofence type
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum GeofenceType {
    /// Inclusion fence - vehicle must stay inside
    Inclusion,
    /// Exclusion fence - vehicle must stay outside
    Exclusion,
}

/// Geofence violation type
#[napi(string_enum)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ViolationType {
    /// No violation
    None,
    /// Outside inclusion fence
    OutsideInclusion,
    /// Inside exclusion fence
    InsideExclusion,
    /// Above max altitude
    AboveMaxAltitude,
    /// Below min altitude
    BelowMinAltitude,
}

/// A polygon geofence definition
#[napi(object)]
#[derive(Debug, Clone)]
pub struct PolygonGeofence {
    /// Unique identifier
    pub id: String,
    /// Fence type
    pub fence_type: GeofenceType,
    /// Polygon vertices
    pub vertices: Vec<GeoPoint>,
    /// Maximum altitude (optional)
    pub max_altitude: Option<f64>,
    /// Minimum altitude (optional)
    pub min_altitude: Option<f64>,
    /// Is the fence enabled
    pub enabled: bool,
}

/// A circular geofence definition
#[napi(object)]
#[derive(Debug, Clone)]
pub struct CircularGeofence {
    /// Unique identifier
    pub id: String,
    /// Fence type
    pub fence_type: GeofenceType,
    /// Center point
    pub center: GeoPoint,
    /// Radius in meters
    pub radius: f64,
    /// Maximum altitude (optional)
    pub max_altitude: Option<f64>,
    /// Minimum altitude (optional)
    pub min_altitude: Option<f64>,
    /// Is the fence enabled
    pub enabled: bool,
}

/// Result of geofence check
#[napi(object)]
#[derive(Debug, Clone)]
pub struct GeofenceCheckResult {
    /// Whether there is a violation
    pub violated: bool,
    /// Type of violation
    pub violation_type: ViolationType,
    /// ID of the violated fence (if any)
    pub fence_id: Option<String>,
    /// Distance to nearest fence boundary (negative if inside exclusion or outside inclusion)
    pub distance_to_boundary: f64,
}

/// Check if a point is inside a polygon using ray casting
#[napi]
pub fn point_in_polygon(point: GeoPoint, polygon: Vec<GeoPoint>) -> bool {
    if polygon.len() < 3 {
        return false;
    }

    let mut inside = false;
    let n = polygon.len();

    let mut j = n - 1;
    for i in 0..n {
        let xi = polygon[i].longitude;
        let yi = polygon[i].latitude;
        let xj = polygon[j].longitude;
        let yj = polygon[j].latitude;

        let intersect = ((yi > point.latitude) != (yj > point.latitude))
            && (point.longitude < (xj - xi) * (point.latitude - yi) / (yj - yi) + xi);

        if intersect {
            inside = !inside;
        }

        j = i;
    }

    inside
}

/// Check if a point is inside a circular geofence
#[napi]
pub fn point_in_circle(point: GeoPoint, center: GeoPoint, radius: f64) -> bool {
    let distance = crate::path::haversine_distance(point, center);
    distance <= radius
}

/// Calculate distance from a point to the nearest polygon edge
#[napi]
pub fn distance_to_polygon_boundary(point: GeoPoint, polygon: Vec<GeoPoint>) -> f64 {
    if polygon.is_empty() {
        return f64::MAX;
    }

    let mut min_distance = f64::MAX;
    let n = polygon.len();

    for i in 0..n {
        let j = (i + 1) % n;
        let dist = distance_to_line_segment(point, polygon[i], polygon[j]);
        if dist < min_distance {
            min_distance = dist;
        }
    }

    min_distance
}

fn distance_to_line_segment(point: GeoPoint, start: GeoPoint, end: GeoPoint) -> f64 {
    let dx = end.longitude - start.longitude;
    let dy = end.latitude - start.latitude;
    let length_squared = dx * dx + dy * dy;

    if length_squared == 0.0 {
        return crate::path::haversine_distance(point, start);
    }

    let t = ((point.longitude - start.longitude) * dx + (point.latitude - start.latitude) * dy)
        / length_squared;
    let t = t.clamp(0.0, 1.0);

    let closest = GeoPoint {
        latitude: start.latitude + t * dy,
        longitude: start.longitude + t * dx,
        altitude: start.altitude,
    };

    crate::path::haversine_distance(point, closest)
}

/// Check a point against a polygon geofence
#[napi]
pub fn check_polygon_geofence(point: GeoPoint, fence: PolygonGeofence) -> GeofenceCheckResult {
    if !fence.enabled {
        return GeofenceCheckResult {
            violated: false,
            violation_type: ViolationType::None,
            fence_id: None,
            distance_to_boundary: f64::MAX,
        };
    }

    // Check altitude limits
    if let Some(max_alt) = fence.max_altitude {
        if point.altitude > max_alt {
            return GeofenceCheckResult {
                violated: true,
                violation_type: ViolationType::AboveMaxAltitude,
                fence_id: Some(fence.id),
                distance_to_boundary: point.altitude - max_alt,
            };
        }
    }

    if let Some(min_alt) = fence.min_altitude {
        if point.altitude < min_alt {
            return GeofenceCheckResult {
                violated: true,
                violation_type: ViolationType::BelowMinAltitude,
                fence_id: Some(fence.id),
                distance_to_boundary: min_alt - point.altitude,
            };
        }
    }

    let inside = point_in_polygon(point, fence.vertices.clone());
    let distance = distance_to_polygon_boundary(point, fence.vertices);

    match fence.fence_type {
        GeofenceType::Inclusion => {
            if !inside {
                GeofenceCheckResult {
                    violated: true,
                    violation_type: ViolationType::OutsideInclusion,
                    fence_id: Some(fence.id),
                    distance_to_boundary: -distance,
                }
            } else {
                GeofenceCheckResult {
                    violated: false,
                    violation_type: ViolationType::None,
                    fence_id: None,
                    distance_to_boundary: distance,
                }
            }
        }
        GeofenceType::Exclusion => {
            if inside {
                GeofenceCheckResult {
                    violated: true,
                    violation_type: ViolationType::InsideExclusion,
                    fence_id: Some(fence.id),
                    distance_to_boundary: -distance,
                }
            } else {
                GeofenceCheckResult {
                    violated: false,
                    violation_type: ViolationType::None,
                    fence_id: None,
                    distance_to_boundary: distance,
                }
            }
        }
    }
}

/// Check a point against a circular geofence
#[napi]
pub fn check_circular_geofence(point: GeoPoint, fence: CircularGeofence) -> GeofenceCheckResult {
    if !fence.enabled {
        return GeofenceCheckResult {
            violated: false,
            violation_type: ViolationType::None,
            fence_id: None,
            distance_to_boundary: f64::MAX,
        };
    }

    // Check altitude limits
    if let Some(max_alt) = fence.max_altitude {
        if point.altitude > max_alt {
            return GeofenceCheckResult {
                violated: true,
                violation_type: ViolationType::AboveMaxAltitude,
                fence_id: Some(fence.id),
                distance_to_boundary: point.altitude - max_alt,
            };
        }
    }

    if let Some(min_alt) = fence.min_altitude {
        if point.altitude < min_alt {
            return GeofenceCheckResult {
                violated: true,
                violation_type: ViolationType::BelowMinAltitude,
                fence_id: Some(fence.id),
                distance_to_boundary: min_alt - point.altitude,
            };
        }
    }

    let distance_to_center = crate::path::haversine_distance(point, fence.center);
    let distance_to_boundary = (distance_to_center - fence.radius).abs();

    match fence.fence_type {
        GeofenceType::Inclusion => {
            if distance_to_center > fence.radius {
                GeofenceCheckResult {
                    violated: true,
                    violation_type: ViolationType::OutsideInclusion,
                    fence_id: Some(fence.id),
                    distance_to_boundary: -(distance_to_center - fence.radius),
                }
            } else {
                GeofenceCheckResult {
                    violated: false,
                    violation_type: ViolationType::None,
                    fence_id: None,
                    distance_to_boundary: fence.radius - distance_to_center,
                }
            }
        }
        GeofenceType::Exclusion => {
            if distance_to_center < fence.radius {
                GeofenceCheckResult {
                    violated: true,
                    violation_type: ViolationType::InsideExclusion,
                    fence_id: Some(fence.id),
                    distance_to_boundary: -(fence.radius - distance_to_center),
                }
            } else {
                GeofenceCheckResult {
                    violated: false,
                    violation_type: ViolationType::None,
                    fence_id: None,
                    distance_to_boundary: distance_to_center - fence.radius,
                }
            }
        }
    }
}
