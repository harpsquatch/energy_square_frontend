"""
User Dashboard Service
Loads user profile data from CSVs with time-shifting to simulate real-time data.
"""
import pandas as pd
import logging
from pathlib import Path
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from zoneinfo import ZoneInfo

logger = logging.getLogger(__name__)


class UserDashboardService:
    """Service to load and query user profile data from CSV files."""
    
    def __init__(self):
        """Initialize the service and discover available data files."""
        # Determine data directory
        service_path = Path(__file__).parent  # be/app/services
        be_path = service_path.parent.parent  # be/
        self.data_dir = be_path / "artifacts" / "user_profiles"
        
        # Dictionary to cache loaded month dataframes by month key (YYYY-MM)
        self.month_files: Dict[str, Path] = {}
        self.month_data_cache: Dict[str, pd.DataFrame] = {}  # Cache loaded DataFrames
        self._discover_month_files()
    
    def _discover_month_files(self):
        """Discover all available user profile CSV files."""
        if not self.data_dir.exists():
            logger.warning(f"User profiles directory not found: {self.data_dir}")
            return
        
        # Find all user profile CSV files (format: user_profiles_Month_YYYY.csv)
        csv_files = sorted(self.data_dir.glob("user_profiles_*.csv"))
        
        for csv_file in csv_files:
            try:
                # Extract month/year from filename: user_profiles_April_2023.csv
                parts = csv_file.stem.replace("user_profiles_", "").split("_")
                if len(parts) >= 2:
                    month_name = parts[0]  # April
                    year = parts[1]  # 2023
                    
                    # Convert month name to number
                    month_map = {
                        "January": 1, "February": 2, "March": 3, "April": 4,
                        "May": 5, "June": 6, "July": 7, "August": 8,
                        "September": 9, "October": 10, "November": 11, "December": 12
                    }
                    month_num = month_map.get(month_name, 1)
                    month_key = f"{year}-{month_num:02d}"
                    
                    self.month_files[month_key] = csv_file
                    logger.debug(f"Discovered user profile file: {csv_file.name} -> {month_key}")
            except Exception as e:
                logger.warning(f"Could not parse filename {csv_file.name}: {e}")
        
        logger.info(f"Discovered {len(self.month_files)} user profile month files")
    
    def _load_month_data(self, month_key: str) -> pd.DataFrame:
        """Load and cache a month's data (with actual DataFrame caching)."""
        # Return cached DataFrame if available
        if month_key in self.month_data_cache:
            return self.month_data_cache[month_key]
        
        if month_key not in self.month_files:
            logger.warning(f"Month file not found: {month_key}")
            return pd.DataFrame()
        
        csv_path = self.month_files[month_key]
        try:
            logger.info(f"Loading user profile data from {csv_path.name}...")
            df = pd.read_csv(csv_path, low_memory=False)
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            
            # Cache the DataFrame
            self.month_data_cache[month_key] = df
            logger.info(f"Cached {len(df)} records from {csv_path.name}")
            return df
        except Exception as e:
            logger.error(f"Error loading {csv_path}: {e}", exc_info=True)
            return pd.DataFrame()
    
    def _get_time_shifted_timestamp(self, target_dt: datetime) -> datetime:
        """
        Find the equivalent timestamp in historical data matching day/month/hour/minute.
        Matches the same day and month from historical years (e.g., Nov 1 11:21 -> Nov 1 11:21 in 2022/2023).
        """
        # Use IST timezone (assuming data is in IST)
        ist = ZoneInfo("Asia/Kolkata")
        target_ist = target_dt.astimezone(ist) if target_dt.tzinfo else target_dt.replace(tzinfo=ist)
        
        # Round to hourly interval (data resolution)
        rounded_now = target_ist.replace(minute=0, second=0, microsecond=0)
        
        # Find month file that has the same month (e.g., if today is Nov, find Nov data)
        target_month = rounded_now.month
        target_day = rounded_now.day
        
        # Find files with matching month
        matching_months = [key for key in self.month_files.keys() if int(key.split('-')[1]) == target_month]
        
        if not matching_months:
            # Fallback: use most recent month
            matching_months = sorted(self.month_files.keys(), reverse=True)[:1]
        
        # Try to find exact day/month/hour/minute match in matching month files
        for month_key in sorted(matching_months, reverse=True):
            df = self._load_month_data(month_key)
            if df.empty:
                continue
            
            # Filter for same month, day, and hour (hourly data, minute always 0), prefer timestamps with activity
            time_match = df[
                (df['timestamp'].dt.month == target_month) &
                (df['timestamp'].dt.day == target_day) &
                (df['timestamp'].dt.hour == rounded_now.hour) &
                ((df['consumption_kw'] > 0) | (df['solar_generation_kw'] > 0))
            ]
            
            if len(time_match) > 0:
                matched_ts = time_match.iloc[-1]['timestamp']
                logger.debug(f"Time-shifted {rounded_now} -> {matched_ts} (from {month_key}, exact day/month match)")
                return matched_ts
            
            # Fallback: match same day/month/hour (even if zeros)
            time_match_any = df[
                (df['timestamp'].dt.month == target_month) &
                (df['timestamp'].dt.day == target_day) &
                (df['timestamp'].dt.hour == rounded_now.hour)
            ]
            
            if len(time_match_any) > 0:
                matched_ts = time_match_any.iloc[-1]['timestamp']
                logger.debug(f"Time-shifted {rounded_now} -> {matched_ts} (from {month_key}, exact day/month match, zeros)")
                return matched_ts
        
        # Fallback: match same month/day but any hour/minute from the day
        for month_key in sorted(matching_months, reverse=True):
            df = self._load_month_data(month_key)
            if df.empty:
                continue
            
            day_match = df[
                (df['timestamp'].dt.month == target_month) &
                (df['timestamp'].dt.day == target_day)
            ]
            
            if len(day_match) > 0:
                # Find closest timestamp to target hour (hourly data, minute always 0)
                day_match = day_match.copy()
                day_match['time_diff'] = abs(day_match['timestamp'].dt.hour - rounded_now.hour)
                closest = day_match.loc[day_match['time_diff'].idxmin()]
                matched_ts = closest['timestamp']
                logger.debug(f"Time-shifted {rounded_now} -> {matched_ts} (from {month_key}, same day, closest hour)")
                return matched_ts
        
        # Last fallback: use latest available data from most recent matching month
        if matching_months:
            month_key = sorted(matching_months, reverse=True)[0]
            df = self._load_month_data(month_key)
            if not df.empty:
                latest_ts = df['timestamp'].max()
                logger.debug(f"Using fallback timestamp: {latest_ts} (from {month_key})")
                return latest_ts
        
        # Last resort: return original timestamp
        return rounded_now
    
    def get_user_data_at_timestamp(self, user_id: str, target_dt: datetime) -> Optional[Dict[str, Any]]:
        """Get user data at a specific timestamp (with time-shifting)."""
        shifted_ts = self._get_time_shifted_timestamp(target_dt)
        logger.debug(f"Time-shifted {target_dt} -> {shifted_ts} for user {user_id}")
        
        # Find the month containing this timestamp
        month_key = shifted_ts.strftime("%Y-%m")
        
        # Try current month, then adjacent months
        for key in [month_key, self._prev_month(month_key), self._next_month(month_key)]:
            if key not in self.month_files:
                logger.debug(f"Skipping month {key} - not in month_files")
                continue
            
            df = self._load_month_data(key)
            if df.empty:
                logger.debug(f"Month {key} data is empty")
                continue
            
            # Filter for user and timestamp (within 1 minute)
            user_df = df[df['user_id'] == user_id].copy()
            if user_df.empty:
                logger.debug(f"No data found for user {user_id} in month {key}")
                continue
            
            logger.debug(f"Found {len(user_df)} records for user {user_id} in month {key}")
            
            # Find closest timestamp (for hourly data, check within 1 hour = 3600 seconds)
            user_df['time_diff'] = abs((user_df['timestamp'] - shifted_ts).dt.total_seconds())
            closest = user_df.loc[user_df['time_diff'].idxmin()]
            
            if closest['time_diff'] <= 3600:  # Within 1 hour (for hourly resolution)
                logger.info(f"Found matching data for user {user_id} (time diff: {closest['time_diff']:.1f}s)")
                return closest.to_dict()
            else:
                logger.debug(f"Closest timestamp for user {user_id} is {closest['time_diff']:.1f}s away (too far)")
        
        logger.warning(f"No data found for user {user_id} near timestamp {shifted_ts}")
        return None
    
    def _prev_month(self, month_key: str) -> str:
        """Get previous month key (YYYY-MM)."""
        year, month = map(int, month_key.split('-'))
        if month == 1:
            return f"{year-1}-12"
        return f"{year}-{month-1:02d}"
    
    def _next_month(self, month_key: str) -> str:
        """Get next month key (YYYY-MM)."""
        year, month = map(int, month_key.split('-'))
        if month == 12:
            return f"{year+1}-01"
        return f"{year}-{month+1:02d}"
    
    async def get_user_dashboard(self, user_id: str, include_users: bool = False) -> Dict[str, Any]:
        """
        Get complete user dashboard data for a specific user.
        
        Args:
            user_id: The user ID to fetch dashboard data for
            include_users: If True, include the list of all available users in the response
        
        Returns data matching the frontend's expected structure.
        """
        now = datetime.now(ZoneInfo("Asia/Kolkata"))
        
        # Use time-shifted "today" - find equivalent day in historical data
        shifted_now = self._get_time_shifted_timestamp(now)
        
        # For "today", use the same day as the shifted timestamp
        shifted_day_start = shifted_now.replace(hour=0, minute=0, second=0, microsecond=0)
        
        # For "this month", use the month of the shifted timestamp
        shifted_month_start = shifted_day_start.replace(day=1)
        
        logger.info(f"Getting dashboard data for user {user_id} at {now} (shifted to {shifted_now})")
        
        # Get current user data
        current_data = self.get_user_data_at_timestamp(user_id, now)
        
        if not current_data:
            logger.warning(f"No current data found for user {user_id} at {now}, returning defaults")
            logger.info(f"Available month files: {list(self.month_files.keys())}")
            return self._default_user_data(user_id)
        
        # Get today's totals using shifted timestamp range
        today_data = self._get_period_totals(user_id, shifted_day_start, shifted_now)
        
        # Get month totals using shifted month range  
        month_data = self._get_period_totals(user_id, shifted_month_start, shifted_now)
        
        # Get the month key we're already using (to avoid loading another file)
        active_month_key = shifted_now.strftime("%Y-%m")
        
        # Get user profile info (solar capacity, location, etc.) - use already-loaded month
        profile_info = self._get_user_profile_info(user_id, month_key=active_month_key)
        
        # Build response matching frontend expectations
        response = {
            "data_available": True,
            "message": None,
            # Current metrics
            "produced_kwh_today": round(today_data.get('solar_kwh', 0), 2),
            "consumed_kwh_today": round(today_data.get('consumption_kwh', 0), 2),
            "net_kwh_today": round(today_data.get('solar_kwh', 0) - today_data.get('consumption_kwh', 0), 2),
            
            # Battery status
            "battery_soc_pct": round(current_data.get('battery_soc_pct', 0), 1),
            "battery_capacity_kwh": round(current_data.get('battery_capacity_kwh', 0), 2),
            "battery_available_kwh": round(current_data.get('battery_available_kwh', 0), 2),
            
            # Financials (placeholder - should come from marketplace service)
            "credits_today": 0.0,
            "total_credits": 0.0,
            "current_rate_eur_kwh": 0.30,  # Placeholder
            "recent_transactions": [],
            
            # Carbon offset
            "carbon_offset_today_kg": round(today_data.get('carbon_offset_kg', 0), 2),
            "carbon_offset_month_kg": round(month_data.get('carbon_offset_kg', 0), 2),
            "carbon_offset_community_rank": 0,  # Placeholder - requires community comparison
            
            # Demand Response (placeholder - should come from DR service)
            "dr_engagement": 0.0,
            "dr_events_participated": 0,
            "dr_total_rewards_eur": 0.0,
            
            # User profile
            "location": profile_info.get('location', 'Unknown'),
            "solar_capacity_kw": round(profile_info.get('solar_capacity_kw', 0), 2),
            
            # Alerts (placeholder - should come from alerts service)
            "user_alerts": [],
        }
        
        # Optionally include users list (for initial load to populate dropdown) - use already-loaded month
        if include_users:
            response["available_users"] = self.list_available_users(month_key=active_month_key)
        
        return response
    
    def _get_period_totals(self, user_id: str, start_dt: datetime, end_dt: datetime) -> Dict[str, float]:
        """Get aggregated totals for a time period."""
        totals = {
            'solar_kwh': 0.0,
            'consumption_kwh': 0.0,
            'carbon_offset_kg': 0.0,
        }
        
        # Determine which months to check
        current = start_dt.replace(day=1)
        months_to_check = set()
        
        while current <= end_dt:
            month_key = current.strftime("%Y-%m")
            months_to_check.add(month_key)
            # Move to next month
            if current.month == 12:
                current = current.replace(year=current.year + 1, month=1)
            else:
                current = current.replace(month=current.month + 1)
        
        # Aggregate data from relevant months
        for month_key in months_to_check:
            if month_key not in self.month_files:
                continue
            
            df = self._load_month_data(month_key)
            if df.empty:
                continue
            
            # Filter for user and time range
            user_df = df[
                (df['user_id'] == user_id) &
                (df['timestamp'] >= start_dt) &
                (df['timestamp'] <= end_dt)
            ]
            
            if not user_df.empty:
                totals['solar_kwh'] += user_df['solar_generation_kwh'].sum()
                totals['consumption_kwh'] += user_df['consumption_kwh'].sum()
                totals['carbon_offset_kg'] += user_df['carbon_offset_kg'].sum()
        
        return totals
    
    def _get_user_profile_info(self, user_id: str, month_key: Optional[str] = None) -> Dict[str, Any]:
        """Get user profile information (static properties)."""
        # Use provided month_key if available (to reuse already-loaded data), otherwise use most recent
        if month_key is None:
            recent_months = sorted(self.month_files.keys(), reverse=True)
            if not recent_months:
                return {
                    'location': 'Unknown',
                    'solar_capacity_kw': 0,
                    'battery_capacity_kwh': 0,
                    'user_type': 'Consumer',
                }
            month_key = recent_months[0]
        
        if month_key not in self.month_files:
            return {
                'location': 'Unknown',
                'solar_capacity_kw': 0,
                'battery_capacity_kwh': 0,
                'user_type': 'Consumer',
            }
        
        df = self._load_month_data(month_key)
        
        if df.empty:
            return {
                'location': 'Unknown',
                'solar_capacity_kw': 0,
                'battery_capacity_kwh': 0,
                'user_type': 'Consumer',
            }
        
        user_df = df[df['user_id'] == user_id]
        if not user_df.empty:
            first_row = user_df.iloc[0]
            
            # Estimate solar capacity from max generation
            max_solar_kw = user_df['solar_generation_kw'].max()
            # Assume 80% capacity utilization for estimation
            estimated_solar_capacity_kw = max_solar_kw / 0.8 if max_solar_kw > 0 else 0
            
            return {
                'location': 'Community Member',  # Placeholder
                'solar_capacity_kw': estimated_solar_capacity_kw,
                'battery_capacity_kwh': first_row.get('battery_capacity_kwh', 0),
                'user_type': first_row.get('user_type', 'Consumer'),
            }
        
        return {
            'location': 'Unknown',
            'solar_capacity_kw': 0,
            'battery_capacity_kwh': 0,
            'user_type': 'Consumer',
        }
    
    def list_available_users(self, month_key: Optional[str] = None) -> list:
        """List all unique user IDs found in the CSV files (loads only one file to get user list)."""
        users = set()
        
        if not self.month_files:
            return []
        
        # Use provided month_key if available (to reuse already-loaded data), otherwise use most recent
        if month_key is None:
            month_key = sorted(self.month_files.keys(), reverse=True)[0]
        
        if month_key not in self.month_files:
            return []
        
        df = self._load_month_data(month_key)
        if not df.empty and 'user_id' in df.columns:
            users.update(df['user_id'].unique())
        
        # Convert to list of user objects matching frontend expectations
        user_list = []
        for user_id in sorted(users):
            profile = self._get_user_profile_info(user_id, month_key=month_key)
            user_list.append({
                'user_id': user_id,
                'name': f"User {user_id.replace('_', ' ').title()}",
                'location': profile.get('location', 'Community Member'),
                'solar_capacity_kw': profile.get('solar_capacity_kw', 0),
                'battery_capacity_kwh': profile.get('battery_capacity_kwh', 0),
                'user_type': profile.get('user_type', 'Consumer'),
            })
        
        return user_list
    
    def _default_user_data(self, user_id: str) -> Dict[str, Any]:
        """Return default data structure when no data is available."""
        return {
            "data_available": False,
            "message": "Data not available",
            "produced_kwh_today": 0.0,
            "consumed_kwh_today": 0.0,
            "net_kwh_today": 0.0,
            "battery_soc_pct": 0.0,
            "battery_capacity_kwh": 0.0,
            "battery_available_kwh": 0.0,
            "credits_today": 0.0,
            "total_credits": 0.0,
            "current_rate_eur_kwh": 0.30,
            "recent_transactions": [],
            "carbon_offset_today_kg": 0.0,
            "carbon_offset_month_kg": 0.0,
            "carbon_offset_community_rank": 0,
            "dr_engagement": 0.0,
            "dr_events_participated": 0,
            "dr_total_rewards_eur": 0.0,
            "location": "Unknown",
            "solar_capacity_kw": 0.0,
            "user_alerts": [],
        }

