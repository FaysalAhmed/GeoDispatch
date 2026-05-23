export type DriverStatus = 'online' | 'offline' | 'busy';

export type VehicleType = 'car' | 'bike' | 'foot';

export type TaskStatus =
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'delivered'
  | 'cancelled';

export interface Driver {
  id: string;
  name: string;
  vehicle_type: VehicleType;
  status: DriverStatus;
  current_location: [number, number] | null;
  last_seen: string;
  created_at: string;
}

export interface DeliveryTask {
  id: string;
  pickup_location: [number, number];
  dropoff_location: [number, number];
  status: TaskStatus;
  assigned_driver_id: string | null;
  estimated_distance: number | null;
  estimated_duration: number | null;
  created_at: string;
}

export interface Zone {
  id: string;
  name: string;
  boundary: GeoJSON.Polygon;
  created_at: string;
}
