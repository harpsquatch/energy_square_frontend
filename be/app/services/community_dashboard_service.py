"""
Community Dashboard Service
Loads community dashboard data from CSVs with time-shifting to simulate real-time data.
"""
import pandas as pd
import numpy as np
import logging
from pathlib import Path
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, List
from zoneinfo import ZoneInfo

logger = logging.getLogger(__name__)


class CommunityDashboardService:
    """Service to load and query community dashboard data from CSV files."""
    
    def __init__(self):
        """Initialize the service and discover available data files."""
        # Determine data directory
        service_path = Path(__file__).parent  # be/app/services
        be_path = service_path.parent.parent  # be/
        self.data_dir = be_path / "artifacts" / "community_dashboard"
        
        # Dictionary to cache loaded month dataframes by month key (YYYY-MM)
        self.month_files: Dict[str, Path] = {}
        self._discover_month_files()
    
    def _discover_month_files(self):
        """Discover all available community dashboard CSV files."""
        if not self.data_dir.exists():
            logger.warning(f"Community dashboard directory not found: {self.data_dir}")
            return
        
        # Find all community dashboard CSV files (format: community_dashboard_Month_YYYY.csv)
        csv_files = sorted(self.data_dir.glob("community_dashboard_*.csv"))
        
        for csv_file in csv_files:
            try:
                # Extract month/year from filename: community_dashboard_April_2023.csv
                parts = csv_file.stem.replace("community_dashboard_", "").split("_")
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
                    logger.debug(f"Discovered community dashboard file: {csv_file.name} -> {month_key}")
            except Exception as e:
                logger.warning(f"Could not parse filename {csv_file.name}: {e}")
        
        logger.info(f"Discovered {len(self.month_files)} community dashboard month files")
    
    def _load_month_data(self, month_key: str) -> pd.DataFrame:
        """Load and cache a month's data."""
        if month_key not in self.month_files:
            logger.warning(f"Month file not found: {month_key}")
            return pd.DataFrame()
        
        csv_path = self.month_files[month_key]
        try:
            df = pd.read_csv(csv_path, low_memory=False)
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            logger.debug(f"Loaded {len(df)} records from {csv_path.name}")
            return df
        except Exception as e:
            logger.error(f"Error loading {csv_path}: {e}")
            return pd.DataFrame()
    
    def _get_time_shifted_timestamp(self, target_dt: datetime) -> datetime:
        """
        Find the equivalent timestamp in historical data using time-of-day matching.
        
        Since we don't have real-time data, we simulate it by finding historical
        data from the same time of day (hour:minute) but from available months.
        """
        # Use IST timezone (assuming data is in IST)
        ist = ZoneInfo("Asia/Kolkata")
        target_ist = target_dt.astimezone(ist) if target_dt.tzinfo else target_dt.replace(tzinfo=ist)
        
        # Round to hourly interval (data resolution)
        rounded_now = target_ist.replace(minute=0, second=0, microsecond=0)
        
        # Find the closest matching timestamp from available data
        recent_months = sorted(self.month_files.keys(), reverse=True)
        
        for month_key in recent_months:
            df = self._load_month_data(month_key)
            if df.empty:
                continue
            
            # Filter for same hour (hourly data, minute always 0), prefer non-zero consumption
            time_match = df[
                (df['timestamp'].dt.hour == rounded_now.hour) &
                (df['total_consumption_kw'] > 0)
            ]
            
            if len(time_match) > 0:
                # Use the most recent matching timestamp
                matched_ts = time_match.iloc[-1]['timestamp']
                logger.debug(f"Time-shifted {rounded_now} -> {matched_ts} (from {month_key})")
                return matched_ts
        
        # Fallback: use latest available data
        if recent_months:
            df = self._load_month_data(recent_months[0])
            if not df.empty:
                latest_ts = df['timestamp'].max()
                logger.debug(f"Using fallback timestamp: {latest_ts}")
                return latest_ts
        
        # Last resort: return original timestamp (will result in no data match)
        return rounded_now
    
    def get_data_at_timestamp(self, target_dt: datetime) -> Optional[Dict[str, Any]]:
        """Get community data at a specific timestamp (with time-shifting)."""
        shifted_ts = self._get_time_shifted_timestamp(target_dt)
        
        # Find the month containing this timestamp
        month_key = shifted_ts.strftime("%Y-%m")
        
        # Try current month, then adjacent months
        for key in [month_key, self._prev_month(month_key), self._next_month(month_key)]:
            if key not in self.month_files:
                continue
            
            df = self._load_month_data(key)
            if df.empty:
                continue
            
            # Find closest timestamp (within 1 hour for hourly resolution)
            df['time_diff'] = abs((df['timestamp'] - shifted_ts).dt.total_seconds())
            closest = df.loc[df['time_diff'].idxmin()]
            
            if closest['time_diff'] <= 3600:  # Within 1 hour (for hourly resolution)
                # Convert to dict and replace NaN with None for JSON serialization
                data_dict = closest.to_dict()
                return {k: (None if pd.isna(v) else v) for k, v in data_dict.items()}
        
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
    
    async def get_community_dashboard_data(self, include_trends: bool = False, trends_days: int = 30) -> Dict[str, Any]:
        """
        Get complete community dashboard data.
        
        Returns data matching the frontend's expected structure.
        """
        now = datetime.now(ZoneInfo("Asia/Kolkata"))
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        
        # Get current data (with time-shifting)
        current_data = self.get_data_at_timestamp(now)
        
        if not current_data:
            logger.warning("No current data found, returning defaults")
            return self._default_community_data()
        
        # Get 24h totals
        yesterday_start = today_start - timedelta(days=1)
        period_24h = self._get_period_totals(yesterday_start, now)
        
        # Build response matching schema
        response = {
            "total_energy_flow": {
                "generation": {
                    "live": round(current_data.get('total_generation_kw') or 0, 2),
                    "history_24h": round(period_24h.get('generation_kwh', 0), 2),
                },
                "consumption": {
                    "live": round(current_data.get('total_consumption_kw') or 0, 2),
                    "history_24h": round(period_24h.get('consumption_kwh', 0), 2),
                },
                "net": round(current_data.get('net_balance_kw') or 0, 2),
                "source_breakdown": {
                    "solar": round(current_data.get('solar_generation_kw') or 0, 2),
                    "fuel_cell": round(current_data.get('fuel_cell_generation_kw') or 0, 2),
                    "grid": round(current_data.get('grid_import_kw') or 0, 2),
                }
            },
            
            "storage_network": {
                "total_capacity": round(current_data.get('storage_network_capacity_kwh') or 0, 2),
                "aggregate_soc": round(current_data.get('current_soc_pct') or 0, 1),
                "available_energy": round(current_data.get('storage_available_energy_kwh') or 0, 2),
                "distribution": None,  # Not available
                "critical_alerts": []
            },
            
            "grid_interaction": {
                "stability_index": round(current_data.get('grid_stability_index') or 0, 2),
                "frequency_hz": round(current_data.get('grid_frequency_hz') or 0, 2),
                "voltage_v": round(current_data.get('grid_voltage_v') or 0, 2),
                "import_rate": round(current_data.get('import_rate_usd_per_kwh') or 0.12, 2),
                "export_rate": round(current_data.get('export_rate_usd_per_kwh') or 0.08, 2),
                "renewable_pct": round(current_data.get('renewable_pct') or 0, 1),
                "grid_load_pct": round(current_data.get('grid_load_pct') or 0, 1),
                "outage_zones": current_data.get('outage_zones_list', '').split(',') if current_data.get('outage_zones_list') and current_data.get('outage_zones_list') != '' else [],
                "outage_zones_count": int(current_data.get('outage_zones_count') or 0),
            },
            
            "participation_summary": {
                "active_members": None,  # Not available - would come from user service
                "contribution_tiers": None,  # Not available
                "demand_response_engagement": None,  # Not available - would come from DR service
            },
            
            "carbon_metrics": {
                "today_offset_kg": round(period_24h.get('carbon_offset_kg', 0), 2),
                "cumulative_offset_kg": round(current_data.get('cumulative_carbon_offset_kg') or 0, 2),
                "vs_fossil_grid_reduction_pct": None,  # Not available
                "regional_rank": None,  # Not available
            },
            
            "marketplace_activity": {
                "volume_traded_kwh": None,  # Not available - would come from marketplace service
                "volume_traded_currency": None,  # Not available
                "number_of_trades": None,  # Not available
                "price_fluctuation": None,  # Not available
                "top_traders": None,  # Not available
            },
            
            "alerts_system_notices": [],  # Not available - would come from alerts service
            
            "leaderboards": {
                "top_producers": [],  # Not available - would come from leaderboard service
                "most_efficient": [],  # Not available
                "carbon_offsetters": [],  # Not available
            }
        }
        
        # Optionally include energy trends in the same response
        if include_trends:
            response["energy_trends"] = await self.get_energy_trends(trends_days)
        
        return response
    
    async def get_energy_trends(self, days: int = 30) -> List[Dict[str, Any]]:
        """
        Get energy trends over time for charts.
        
        Args:
            days: Number of days to retrieve (1 = hourly, 7+ = daily aggregates)
            
        Returns:
            List of energy trend data points
        """
        now = datetime.now(ZoneInfo("Asia/Kolkata"))
        
        if days == 1:
            # Return hourly data for 24h view
            start_dt = now - timedelta(hours=24)
            return self._get_hourly_trends(start_dt, now)
        else:
            # Return daily aggregates for multi-day view
            start_dt = now - timedelta(days=days)
            return self._get_daily_trends(start_dt, now)
    
    def _get_hourly_trends(self, start_dt: datetime, end_dt: datetime) -> List[Dict[str, Any]]:
        """Get hourly aggregated energy trends."""
        trends = []
        
        # Determine which months to check
        months_to_check = self._get_months_in_range(start_dt, end_dt)
        
        # For each hour in the range, aggregate data
        current_hour = start_dt.replace(minute=0, second=0, microsecond=0)
        
        while current_hour <= end_dt:
            hour_end = current_hour + timedelta(hours=1)
            
            totals = self._get_period_totals(current_hour, min(hour_end, end_dt))
            
            trends.append({
                "date": current_hour,
                "produced": round(totals.get('generation_kwh', 0), 2),
                "consumed": round(totals.get('consumption_kwh', 0), 2),
                "sold": round(totals.get('export_kwh', 0), 2),
                "bought": round(totals.get('import_kwh', 0), 2),
                "carbon_offset": round(totals.get('carbon_offset_kg', 0), 2),
                "efficiency": 100.0 if totals.get('consumption_kwh', 0) > 0 else 0.0,  # Simplified
            })
            
            current_hour = hour_end
        
        return trends
    
    def _get_daily_trends(self, start_dt: datetime, end_dt: datetime) -> List[Dict[str, Any]]:
        """Get daily aggregated energy trends."""
        trends = []
        
        # Start from beginning of first day
        current_day = start_dt.replace(hour=0, minute=0, second=0, microsecond=0)
        
        while current_day <= end_dt:
            day_end = current_day + timedelta(days=1)
            
            totals = self._get_period_totals(current_day, min(day_end, end_dt))
            
            trends.append({
                "date": current_day,
                "produced": round(totals.get('generation_kwh', 0), 2),
                "consumed": round(totals.get('consumption_kwh', 0), 2),
                "sold": round(totals.get('export_kwh', 0), 2),
                "bought": round(totals.get('import_kwh', 0), 2),
                "carbon_offset": round(totals.get('carbon_offset_kg', 0), 2),
                "efficiency": 100.0 if totals.get('consumption_kwh', 0) > 0 else 0.0,  # Simplified
            })
            
            current_day = day_end
        
        return trends
    
    def _get_period_totals(self, start_dt: datetime, end_dt: datetime) -> Dict[str, float]:
        """Get aggregated totals for a time period."""
        totals = {
            'generation_kwh': 0.0,
            'consumption_kwh': 0.0,
            'export_kwh': 0.0,
            'import_kwh': 0.0,
            'carbon_offset_kg': 0.0,
        }
        
        # Determine which months to check
        months_to_check = self._get_months_in_range(start_dt, end_dt)
        
        # Aggregate data from relevant months
        for month_key in months_to_check:
            if month_key not in self.month_files:
                continue
            
            df = self._load_month_data(month_key)
            if df.empty:
                continue
            
            # Filter for time range
            period_df = df[
                (df['timestamp'] >= start_dt) &
                (df['timestamp'] <= end_dt)
            ]
            
            if not period_df.empty:
                # Convert kW to kWh (hourly intervals = 1.0 hours)
                interval_hours = 1.0
                solar_kwh = period_df['solar_generation_kwh'].sum()
                fuel_cell_kwh = (period_df['fuel_cell_generation_kw'].sum() * interval_hours)
                
                totals['generation_kwh'] += solar_kwh + fuel_cell_kwh
                totals['consumption_kwh'] += period_df['total_consumption_kwh'].sum()
                totals['export_kwh'] += (period_df['grid_export_kw'].sum() * interval_hours)
                totals['import_kwh'] += (period_df['grid_import_kw'].sum() * interval_hours)
                totals['carbon_offset_kg'] += period_df['carbon_offset_kg'].sum()
        
        return totals
    
    def _get_months_in_range(self, start_dt: datetime, end_dt: datetime) -> set:
        """Get set of month keys (YYYY-MM) for a date range."""
        months = set()
        current = start_dt.replace(day=1)
        
        while current <= end_dt:
            month_key = current.strftime("%Y-%m")
            months.add(month_key)
            
            # Move to next month
            if current.month == 12:
                current = current.replace(year=current.year + 1, month=1)
            else:
                current = current.replace(month=current.month + 1)
        
        return months
    
    def _default_community_data(self) -> Dict[str, Any]:
        """Return default data structure when no data is available."""
        return {
            "total_energy_flow": {
                "generation": {"live": 0.0, "history_24h": 0.0},
                "consumption": {"live": 0.0, "history_24h": 0.0},
                "net": 0.0,
                "source_breakdown": {"solar": 0.0, "fuel_cell": 0.0, "grid": 0.0}
            },
            "storage_network": {
                "total_capacity": 0.0,
                "aggregate_soc": 0.0,
                "available_energy": 0.0,
                "distribution": None,
                "critical_alerts": []
            },
            "grid_interaction": {
                "stability_index": 0.0,
                "frequency_hz": 0.0,
                "voltage_v": 0.0,
                "import_rate": 0.12,
                "export_rate": 0.08,
                "renewable_pct": 0.0,
                "grid_load_pct": 0.0,
                "outage_zones": [],
                "outage_zones_count": 0,
            },
            "participation_summary": {
                "active_members": None,
                "contribution_tiers": None,
                "demand_response_engagement": None,
            },
            "carbon_metrics": {
                "today_offset_kg": 0.0,
                "cumulative_offset_kg": 0.0,
                "vs_fossil_grid_reduction_pct": None,
                "regional_rank": None,
            },
            "marketplace_activity": {
                "volume_traded_kwh": None,
                "volume_traded_currency": None,
                "number_of_trades": None,
                "price_fluctuation": None,
                "top_traders": None,
            },
            "alerts_system_notices": [],
            "leaderboards": {
                "top_producers": [],
                "most_efficient": [],
                "carbon_offsetters": [],
            }
        }

