"""
Profile Generation Module
Generates coherent community dashboard and user profile data.
Ensures user totals aggregate to match community totals (bottom-up approach).
"""
import pandas as pd
import numpy as np
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import random
import logging

logger = logging.getLogger(__name__)


class CommunityProfileGenerator:
    """Generate community dashboard profile data."""
    
    def __init__(self):
        """Initialize the community profile generator."""
        pass
    
    def generate_community_dashboard_data(
        self, 
        transformed_df: pd.DataFrame, 
        month_name: str, 
        output_dir: Path
    ) -> Tuple[pd.DataFrame, Dict]:
        """
        Generate community dashboard data from transformed and feature-engineered data.
        
        Args:
            transformed_df: DataFrame with 1-minute intervals and features
            month_name: Month name for file naming
            output_dir: Output directory path
            
        Returns:
            Tuple of (community_df, summary_dict)
        """
        logger.info(f"Generating community dashboard data for {month_name}")
        
        # Select columns for community dashboard output
        community_cols = [
            'timestamp', 'hour', 'minute', 'day_of_week', 'is_weekend',
            'Battery_Active_Power', 'PVPCS_Active_Power', 'GE_Active_Power', 'FC_Active_Power',
            'MG-LV-MSB_AC_Voltage', 'MG-LV-MSB_Frequency', 'Inlet_Temperature_of_Chilled_Water', 'Outlet_Temperature',
            # Generation & Consumption
            'solar_generation_kw', 'fuel_cell_generation_kw', 'battery_power_kw', 'total_consumption_kw',
            'total_generation_kw', 'net_balance_kw', 
            # Grid metrics
            'grid_voltage_v', 'grid_frequency_hz', 'grid_export_kw', 'grid_import_kw', 
            'grid_stability_index', 'renewable_pct', 'grid_load_pct',
            # Storage metrics
            'storage_network_capacity_kwh', 'current_soc_pct', 'storage_available_energy_kwh',
            # Pricing metrics
            'import_rate_usd_per_kwh', 'export_rate_usd_per_kwh',
            # Alert metrics
            'outage_zones_count', 'outage_zones_list',
            # Energy metrics
            'solar_generation_kwh', 'total_consumption_kwh', 'net_balance_kwh',
            # Carbon metrics
            'carbon_offset_kg', 'cumulative_solar_kwh', 'cumulative_consumption_kwh', 'cumulative_carbon_offset_kg'
        ]
        
        # Filter to only columns that exist
        available_cols = [col for col in community_cols if col in transformed_df.columns]
        community_df = transformed_df[available_cols].copy()
        
        # Save community dashboard CSV
        month_safe = month_name.replace(' ', '_').replace('/', '_')
        output_csv = output_dir / "community_dashboard" / f"community_dashboard_{month_safe}.csv"
        output_csv.parent.mkdir(parents=True, exist_ok=True)
        community_df.to_csv(output_csv, index=False)
        logger.info(f"Saved community dashboard: {output_csv.name}")
        
        # Create summary
        summary = {
            'generation_date': datetime.now().isoformat(),
            'period': month_name,
            'total_intervals': len(community_df),
            'energy_totals': {
                'total_solar_kwh': round(community_df['solar_generation_kwh'].sum(), 2),
                'total_consumption_kwh': round(community_df['total_consumption_kwh'].sum(), 2),
                'total_carbon_offset_kg': round(community_df['carbon_offset_kg'].sum(), 2),
            },
            'averages': {
                'avg_solar_kw': round(community_df['solar_generation_kw'].mean(), 2),
                'avg_consumption_kw': round(community_df['total_consumption_kw'].mean(), 2),
            }
        }
        
        return community_df, summary


class UserProfileGenerator:
    """Generate user profile data that aggregates to community totals."""
    
    def __init__(self):
        """Initialize the user profile generator."""
        random.seed(42)
        np.random.seed(42)
    
    def determine_optimal_user_count(self, community_df: pd.DataFrame) -> int:
        """Determine optimal number of users based on community capacity."""
        peak_solar = community_df['solar_generation_kw'].max()
        avg_solar = community_df['solar_generation_kw'].mean()
        avg_user_solar = 5.0  # kW average residential system
        
        estimated_users = max(5, min(int(avg_solar / avg_user_solar), 15))
        logger.info(f"Optimal user count: {estimated_users} (peak: {peak_solar:.2f} kW, avg: {avg_solar:.2f} kW)")
        return estimated_users
    
    def create_user_profiles(self, n_users: int) -> List[Dict]:
        """
        Create user profiles with different characteristics.
        
        Users are classified as:
        - Consumer: No solar capacity (solar_capacity = 0), only consumes
        - Prosumer: Has solar capacity (solar_capacity > 0), generates and consumes
        
        User type is determined at creation and remains consistent.
        """
        profiles = []
        solar_capacities = [0.0, 2.0, 3.5, 4.0, 5.0, 6.0, 8.0, 10.0]  # 0.0 = Consumer
        battery_capacities = [0.0, 5.0, 7.5, 8.0, 10.0, 12.0, 15.0, 20.0]  # 0.0 for consumers
        daily_consumptions = [8.0, 9.5, 10.0, 12.0, 15.0, 18.0, 20.0]  # kWh/day
        schedule_types = ['morning', 'evening', 'balanced']
        
        for i in range(1, n_users + 1):
            user_id = f"user_{i:03d}"
            solar_capacity = random.choice(solar_capacities)
            # Consumers don't have batteries
            battery_capacity = 0.0 if solar_capacity == 0.0 else random.choice([cap for cap in battery_capacities if cap > 0])
            avg_daily_consumption = random.choice(daily_consumptions)
            schedule_type = random.choice(schedule_types)
            
            if schedule_type == 'morning':
                peak_hour = random.choice([7, 8, 9])
            elif schedule_type == 'evening':
                peak_hour = random.choice([18, 19, 20])
            else:
                peak_hour = random.choice([8, 12, 18])
            
            profiles.append({
                'user_id': user_id,
                'name': f"Member {i}",
                'location': random.choice(['North Zone', 'South Zone', 'Central Zone', 'East Zone', 'West Zone']),
                'solar_capacity_kw': solar_capacity,
                'battery_capacity_kwh': battery_capacity,
                'avg_daily_consumption_kwh': avg_daily_consumption,
                'schedule_type': schedule_type,
                'peak_consumption_hour': peak_hour,
                'initial_battery_soc_pct': random.uniform(30, 90),
                'variation_factor': random.uniform(0.85, 1.15),
            })
        
        return profiles
    
    def get_schedule_multiplier(self, hour: int, schedule_type: str, peak_hour: int) -> float:
        """Get consumption multiplier based on user schedule."""
        if schedule_type == 'morning':
            if 6 <= hour <= 9:
                return 1.5 + (1 - abs(hour - peak_hour) / 3) * 0.5
            elif hour >= 22 or hour <= 5:
                return 0.5  # Night baseline (NOT zero!)
            else:
                return 1.0
        elif schedule_type == 'evening':
            if 18 <= hour <= 21:
                return 1.5 + (1 - abs(hour - peak_hour) / 3) * 0.5
            elif 0 <= hour <= 7:
                return 0.5  # Night baseline (NOT zero!)
            else:
                return 1.0
        else:  # balanced
            if 7 <= hour <= 9 or 18 <= hour <= 21:
                return 1.3
            elif hour >= 23 or hour <= 5:
                return 0.6  # Night baseline (NOT zero!)
            else:
                return 1.0
    
    def generate_user_profiles_from_community(
        self,
        community_df: pd.DataFrame,
        profiles: List[Dict],
        month_name: str,
        output_dir: Path
    ) -> Tuple[pd.DataFrame, List[Dict]]:
        """
        Generate user profiles that aggregate to match community totals exactly.
        Bottom-up approach: distribute community totals proportionally to users.
        
        Args:
            community_df: Community dashboard DataFrame
            profiles: List of user profile dictionaries
            month_name: Month name for file naming
            output_dir: Output directory path
            
        Returns:
            Tuple of (user_profiles_df, updated_profiles_list)
        """
        logger.info(f"Generating user profiles for {month_name} - Ensuring coherence")
        
        interval_hours = 1.0  # 1 hour (hourly resolution)
        emission_factor = 0.5  # kg CO2 per kWh
        
        # Calculate total user solar capacity and consumption weight
        # Only Prosumers contribute to solar capacity (Consumers have solar_capacity = 0)
        total_user_solar_capacity = sum(p['solar_capacity_kw'] for p in profiles if p['solar_capacity_kw'] > 0)
        total_user_daily_consumption = sum(p['avg_daily_consumption_kwh'] for p in profiles)
        
        # Calculate community totals for validation
        community_total_solar_kwh = community_df['solar_generation_kwh'].sum()
        community_total_consumption_kwh = community_df['total_consumption_kwh'].sum()
        
        all_user_data = []
        
        for profile in profiles:
            user_id = profile['user_id']
            solar_capacity = profile['solar_capacity_kw']
            battery_capacity = profile['battery_capacity_kwh']
            avg_daily_consumption = profile['avg_daily_consumption_kwh']
            schedule_type = profile['schedule_type']
            peak_hour = profile['peak_consumption_hour']
            variation_factor = profile['variation_factor']
            
            # Solar capacity weight (proportion of total user capacity)
            # Consumers (solar_capacity = 0) have no weight in solar distribution
            if solar_capacity > 0 and total_user_solar_capacity > 0:
                solar_weight = solar_capacity / total_user_solar_capacity
            else:
                solar_weight = 0.0  # Consumer: no solar generation
            
            # Consumption weight (proportion of total user consumption)
            consumption_weight = avg_daily_consumption / total_user_daily_consumption if total_user_daily_consumption > 0 else 1.0 / len(profiles)
            
            battery_soc_pct = profile['initial_battery_soc_pct']
            cumulative_solar_kwh = 0
            cumulative_consumption_kwh = 0
            cumulative_carbon_offset_kg = 0
            
            user_data = []
            
            for _, comm_row in community_df.iterrows():
                hour = comm_row['hour']
                minute = comm_row['minute']
                is_weekend = comm_row['is_weekend']
                
                # === SOLAR GENERATION ===
                # Consumers (solar_capacity = 0) don't generate
                if solar_capacity > 0:
                    community_solar_kw = comm_row['solar_generation_kw']
                    base_user_solar_kw = community_solar_kw * solar_weight
                    
                    # Apply variations
                    weekend_factor = 0.95 if is_weekend else 1.0
                    random_variation = random.uniform(0.90, 1.10)
                    
                    anomaly_solar = 1.0
                    if random.random() < 0.001:
                        anomaly_solar = random.choice([0.1, 0.5, 1.5])
                    
                    solar_generation_kw = max(0, base_user_solar_kw * weekend_factor * random_variation * variation_factor * anomaly_solar)
                    solar_generation_kwh = solar_generation_kw * interval_hours
                else:
                    # Consumer: no solar generation
                    solar_generation_kw = 0.0
                    solar_generation_kwh = 0.0
                
                # === CONSUMPTION ===
                community_consumption_kw = comm_row['total_consumption_kw']
                base_user_consumption_kw = community_consumption_kw * consumption_weight
                
                schedule_multiplier = self.get_schedule_multiplier(hour, schedule_type, peak_hour)
                
                if is_weekend:
                    weekend_factor_cons = random.uniform(0.85, 0.95)
                    if hour < 10:
                        weekend_factor_cons *= 0.8
                else:
                    weekend_factor_cons = random.uniform(0.95, 1.05)
                
                random_variation_cons = random.uniform(0.85, 1.15)
                
                anomaly_consumption = 1.0
                if random.random() < 0.001:
                    anomaly_consumption = random.choice([0.2, 2.5])
                
                hourly_avg_consumption = avg_daily_consumption / 24.0
                min_baseline_kw = hourly_avg_consumption * 0.10  # 10% baseline
                
                consumption_kw = base_user_consumption_kw * schedule_multiplier * weekend_factor_cons * random_variation_cons * variation_factor * anomaly_consumption
                
                if community_consumption_kw < min_baseline_kw * len(profiles):
                    consumption_kw = min_baseline_kw * schedule_multiplier * weekend_factor_cons
                
                consumption_kw = max(min_baseline_kw, consumption_kw)
                consumption_kwh = consumption_kw * interval_hours
                
                # === BATTERY BEHAVIOR (Priority: Charge first, then export excess) ===
                battery_charge_kw = 0
                battery_discharge_kw = 0
                battery_power_kw = 0
                battery_available_kwh = 0
                
                # Initialize grid export/import variables
                grid_export_kw = 0
                grid_export_kwh = 0
                grid_import_kw = 0
                grid_import_kwh = 0
                
                # Calculate net before battery
                net_before_battery_kw = solar_generation_kw - consumption_kw
                
                if battery_capacity > 0:  # Prosumer with battery
                    if net_before_battery_kw > 0:
                        # Surplus: Charge battery first (priority)
                        # Battery can charge up to 95% SOC
                        if battery_soc_pct < 95:
                            max_charge_rate_kw = battery_capacity * 0.8  # Max charge rate (80% of capacity per hour)
                            energy_needed_kwh = (battery_capacity * (95 - battery_soc_pct) / 100)
                            max_charge_from_surplus_kw = min(net_before_battery_kw, energy_needed_kwh / interval_hours, max_charge_rate_kw)
                            
                            battery_charge_kw = max_charge_from_surplus_kw
                            battery_power_kw = -battery_charge_kw  # Negative = charging
                            
                            # Update battery SOC
                            battery_energy_change_kwh = battery_charge_kw * interval_hours
                            battery_soc_pct += (battery_energy_change_kwh / battery_capacity) * 100
                            battery_soc_pct = min(95, battery_soc_pct)  # Cap at 95% for safety
                    
                    elif net_before_battery_kw < 0:
                        # Deficit: Discharge battery first (priority)
                        # Battery can discharge down to 10% SOC
                        if battery_soc_pct > 10:
                            max_discharge_rate_kw = battery_capacity * 0.8  # Max discharge rate
                            energy_available_kwh = (battery_capacity * (battery_soc_pct - 10) / 100)
                            max_discharge_to_cover_deficit_kw = min(abs(net_before_battery_kw), energy_available_kwh / interval_hours, max_discharge_rate_kw)
                            
                            battery_discharge_kw = max_discharge_to_cover_deficit_kw
                            battery_power_kw = battery_discharge_kw  # Positive = discharging
                            
                            # Update battery SOC
                            battery_energy_change_kwh = -battery_discharge_kw * interval_hours
                            battery_soc_pct += (battery_energy_change_kwh / battery_capacity) * 100
                            battery_soc_pct = max(10, battery_soc_pct)  # Floor at 10% for battery health
                
                # Net balance after battery (charging/discharging affects net)
                net_balance_kw = net_before_battery_kw + battery_power_kw
                net_balance_kwh = net_balance_kw * interval_hours
                
                # Battery available energy
                battery_available_kwh = battery_capacity * (battery_soc_pct / 100) if battery_capacity > 0 else 0
                
                # === GRID EXPORT/IMPORT (After battery priority) ===
                # Excess energy after battery charging is available for export
                # Deficit after battery discharging requires import
                grid_export_kw = max(0, net_balance_kw)  # Surplus after battery charging
                grid_export_kwh = grid_export_kw * interval_hours
                grid_import_kw = max(0, -net_balance_kw)  # Deficit after battery discharging
                grid_import_kwh = grid_import_kw * interval_hours
                
                # Carbon offset
                carbon_offset_kg = solar_generation_kwh * emission_factor
                
                # Cumulative
                cumulative_solar_kwh += solar_generation_kwh
                cumulative_consumption_kwh += consumption_kwh
                cumulative_carbon_offset_kg += carbon_offset_kg
                
                user_data.append({
                    'timestamp': comm_row['timestamp'],
                    'user_id': user_id,
                    'hour': hour,
                    'minute': minute,
                    'day_of_week': comm_row['day_of_week'],
                    'is_weekend': is_weekend,
                    # Generation (cannot control - weather dependent)
                    'solar_generation_kw': round(solar_generation_kw, 3),
                    'solar_generation_kwh': round(solar_generation_kwh, 4),
                    # Consumption (cannot control - behavioral)
                    'consumption_kw': round(consumption_kw, 3),
                    'consumption_kwh': round(consumption_kwh, 4),
                    # Battery (simulated behavior: charge first, then export)
                    'battery_capacity_kwh': battery_capacity,
                    'battery_charge_kw': round(battery_charge_kw, 3),
                    'battery_discharge_kw': round(battery_discharge_kw, 3),
                    'battery_power_kw': round(battery_power_kw, 3),  # Negative = charging, Positive = discharging
                    'battery_soc_pct': round(battery_soc_pct, 2),
                    'battery_available_kwh': round(battery_available_kwh, 3),
                    # Net balance (after battery: solar - consumption + battery)
                    'net_balance_kw': round(net_balance_kw, 3),
                    'net_balance_kwh': round(net_balance_kwh, 4),
                    # Grid export/import potential (not actual transactions)
                    'grid_export_kw': round(grid_export_kw, 3),
                    'grid_export_kwh': round(grid_export_kwh, 4),
                    'grid_import_kw': round(grid_import_kw, 3),
                    'grid_import_kwh': round(grid_import_kwh, 4),
                    # Carbon offset (calculated from solar)
                    'carbon_offset_kg': round(carbon_offset_kg, 4),
                    # Cumulative metrics
                    'cumulative_solar_kwh': round(cumulative_solar_kwh, 2),
                    'cumulative_consumption_kwh': round(cumulative_consumption_kwh, 2),
                    'cumulative_carbon_offset_kg': round(cumulative_carbon_offset_kg, 2),
                })
            
            user_df = pd.DataFrame(user_data)
            
            # Classify user type based on whether they have solar generation capability
            # Prosumer = has solar generation (generates AND consumes)
            # Consumer = no solar generation (only consumes)
            user_type = 'Prosumer' if solar_capacity > 0 else 'Consumer'
            profile['user_type'] = user_type
            user_df['user_type'] = user_type
            
            all_user_data.append(user_df)
            
            logger.info(f"{user_id}: {user_type} | Solar: {user_df['solar_generation_kwh'].sum():.1f} kWh | Cons: {user_df['consumption_kwh'].sum():.1f} kWh")
        
        # Combine all user data
        combined_df = pd.concat(all_user_data, ignore_index=True)
        
        # NORMALIZATION: Ensure user totals match community totals exactly
        user_total_solar_kwh = combined_df['solar_generation_kwh'].sum()
        user_total_consumption_kwh = combined_df['consumption_kwh'].sum()
        
        solar_normalization_factor = community_total_solar_kwh / user_total_solar_kwh if user_total_solar_kwh > 0 else 1.0
        consumption_normalization_factor = community_total_consumption_kwh / user_total_consumption_kwh if user_total_consumption_kwh > 0 else 1.0
        
        # Only normalize if difference is > 1%
        if abs(solar_normalization_factor - 1.0) > 0.01:
            logger.info(f"Normalizing solar by factor: {solar_normalization_factor:.4f}")
            combined_df['solar_generation_kw'] = combined_df['solar_generation_kw'] * solar_normalization_factor
            combined_df['solar_generation_kwh'] = combined_df['solar_generation_kwh'] * solar_normalization_factor
            combined_df = combined_df.sort_values(['user_id', 'timestamp']).reset_index(drop=True)
            for user_id in combined_df['user_id'].unique():
                user_mask = combined_df['user_id'] == user_id
                combined_df.loc[user_mask, 'cumulative_solar_kwh'] = combined_df.loc[user_mask, 'solar_generation_kwh'].cumsum()
                combined_df.loc[user_mask, 'carbon_offset_kg'] = combined_df.loc[user_mask, 'solar_generation_kwh'] * emission_factor
                combined_df.loc[user_mask, 'cumulative_carbon_offset_kg'] = combined_df.loc[user_mask, 'carbon_offset_kg'].cumsum()
        
        if abs(consumption_normalization_factor - 1.0) > 0.01:
            logger.info(f"Normalizing consumption by factor: {consumption_normalization_factor:.4f}")
            combined_df['consumption_kw'] = combined_df['consumption_kw'] * consumption_normalization_factor
            combined_df['consumption_kwh'] = combined_df['consumption_kwh'] * consumption_normalization_factor
            for user_id in combined_df['user_id'].unique():
                user_mask = combined_df['user_id'] == user_id
                combined_df.loc[user_mask, 'cumulative_consumption_kwh'] = combined_df.loc[user_mask, 'consumption_kwh'].cumsum()
        
        # Recalculate net balance and grid export/import after normalization
        # Note: Battery power is already included in net_balance from generation logic
        # Net balance = solar - consumption + battery_power
        combined_df['net_balance_kw'] = combined_df['solar_generation_kw'] - combined_df['consumption_kw'] + combined_df['battery_power_kw']
        combined_df['net_balance_kwh'] = combined_df['net_balance_kw'] * interval_hours
        combined_df['grid_export_kw'] = combined_df['net_balance_kw'].apply(lambda x: max(0, x))
        combined_df['grid_export_kwh'] = combined_df['grid_export_kw'] * interval_hours
        combined_df['grid_import_kw'] = combined_df['net_balance_kw'].apply(lambda x: max(0, -x))
        combined_df['grid_import_kwh'] = combined_df['grid_import_kw'] * interval_hours
        
        # VALIDATION: Check coherence after normalization
        final_user_solar = combined_df['solar_generation_kwh'].sum()
        final_user_consumption = combined_df['consumption_kwh'].sum()
        
        logger.info(f"VALIDATION - Solar: {final_user_solar:.2f} vs Community: {community_total_solar_kwh:.2f} kWh")
        logger.info(f"VALIDATION - Consumption: {final_user_consumption:.2f} vs Community: {community_total_consumption_kwh:.2f} kWh")
        
        # Save user profiles CSV
        month_safe = month_name.replace(' ', '_').replace('/', '_')
        output_csv = output_dir / "user_profiles" / f"user_profiles_{month_safe}.csv"
        output_csv.parent.mkdir(parents=True, exist_ok=True)
        combined_df.to_csv(output_csv, index=False)
        logger.info(f"Saved user profiles: {output_csv.name}")
        
        return combined_df, profiles

