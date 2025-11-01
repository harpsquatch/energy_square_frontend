"""
Data Transformation Module
Transforms raw Mesa Del Sol data from 10-second to hourly interval aggregated data.

Note: Raw Mesa Del Sol data is at 10-second resolution, so we aggregate to hourly
intervals using mean values for power/voltage/frequency metrics.
"""
import pandas as pd
import numpy as np
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class DataTransformation:
    """Transform raw data to hourly aggregated intervals."""
    
    def __init__(self):
        """Initialize the transformation service."""
        pass
    
    def add_time_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Add time-based features to DataFrame.
        
        Args:
            df: DataFrame with Timestamp column
            
        Returns:
            DataFrame with additional time features
        """
        if df.empty:
            return df
        
        # Round timestamps to hourly intervals (1 hour)
        df['timestamp_rounded'] = df['Timestamp'].dt.floor('1H')
        
        # Add helper columns
        df['hour'] = df['timestamp_rounded'].dt.hour
        df['minute'] = 0  # All hourly records have minute = 0
        df['date'] = df['timestamp_rounded'].dt.date
        df['day_of_week'] = df['timestamp_rounded'].dt.dayofweek
        df['is_weekend'] = df['day_of_week'] >= 5
        
        return df
    
    def aggregate_to_hourly(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Aggregate raw data from 10-second resolution to hourly intervals.
        
        Mesa Del Sol raw data is at 10-second resolution, so we aggregate to hourly
        intervals (360 records per hour: 10 seconds * 360 = 3600 seconds = 1 hour).
        
        Uses mean aggregation for power/voltage/frequency metrics.
        
        Args:
            df: DataFrame with raw data and time features (10-second resolution)
            
        Returns:
            Aggregated DataFrame with hourly intervals
        """
        if df.empty:
            return pd.DataFrame()
        
        # Aggregate from 10-second to hourly intervals
        hourly_data = []
        for (timestamp_rounded,), group in df.groupby(['timestamp_rounded']):
            hourly_agg = {
                'timestamp': timestamp_rounded,
                'hour': group['hour'].iloc[0],
                'minute': 0,  # All hourly records have minute = 0
                'day_of_week': group['day_of_week'].iloc[0],
                'is_weekend': group['is_weekend'].iloc[0],
                'PVPCS_Active_Power': group['PVPCS_Active_Power'].mean(),
                'Battery_Active_Power': group['Battery_Active_Power'].mean(),
                'FC_Active_Power': group['FC_Active_Power'].mean(),
                'GE_Active_Power': group['GE_Active_Power'].mean(),  # Can be negative
                'MG-LV-MSB_AC_Voltage': group['MG-LV-MSB_AC_Voltage'].mean(),
                'MG-LV-MSB_Frequency': group['MG-LV-MSB_Frequency'].mean(),
                'Inlet_Temperature_of_Chilled_Water': group['Inlet_Temperature_of_Chilled_Water'].mean(),
                'Outlet_Temperature': group['Outlet_Temperature'].mean(),
            }
            hourly_data.append(hourly_agg)
        
        hourly_df = pd.DataFrame(hourly_data)
        hourly_df = hourly_df.sort_values('timestamp').reset_index(drop=True)
        
        logger.info(f"Aggregated from {len(df)} 10-second records to {len(hourly_df)} hourly intervals")
        
        return hourly_df
    
    def transform_month_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Complete transformation pipeline for a month.
        
        Args:
            df: Raw DataFrame from ingestion
            
        Returns:
            Transformed DataFrame with hourly intervals
        """
        if df.empty:
            return pd.DataFrame()
        
        # Add time features
        df = self.add_time_features(df)
        
        # Aggregate to hourly intervals
        df = self.aggregate_to_hourly(df)
        
        return df

