"""
Data Ingestion Module
Loads and validates raw Mesa Del Sol CSV data files.
"""
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class MesaDataIngestion:
    """Ingest raw Mesa Del Sol CSV data files."""
    
    def __init__(self):
        """Initialize the data ingestion service."""
        pass
    
    def load_raw_csv(self, csv_path: str) -> pd.DataFrame:
        """
        Load raw Mesa Del Sol CSV file.
        
        Args:
            csv_path: Path to the CSV file
            
        Returns:
            DataFrame with raw data, or empty DataFrame if error
        """
        try:
            logger.info(f"Loading raw CSV: {csv_path}")
            df = pd.read_csv(csv_path)
            logger.info(f"Loaded {len(df)} raw records from {csv_path}")
            return df
        except Exception as e:
            logger.error(f"Error loading CSV {csv_path}: {e}")
            return pd.DataFrame()
    
    def validate_and_clean(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Validate and clean raw data.
        
        - Parse timestamps
        - Remove invalid dates
        - Clean sentinel values (-999999)
        - Validate required columns exist
        
        Args:
            df: Raw DataFrame
            
        Returns:
            Cleaned DataFrame
        """
        if df.empty:
            return df
        
        # Parse timestamps
        df['Timestamp'] = pd.to_datetime(df['Timestamp'], format='%Y/%m/%d %H:%M:%S', errors='coerce')
        
        # Drop invalid dates
        initial_count = len(df)
        df = df[df['Timestamp'].notna()].copy()
        dropped = initial_count - len(df)
        if dropped > 0:
            logger.warning(f"Dropped {dropped} records with invalid timestamps")
        
        # Clean sentinel values (-999999)
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            df[col] = df[col].replace(-999999, np.nan)
        
        # Validate required columns
        required_cols = ['Timestamp', 'PVPCS_Active_Power', 'GE_Active_Power', 'Battery_Active_Power', 
                        'FC_Active_Power', 'MG-LV-MSB_AC_Voltage', 'MG-LV-MSB_Frequency']
        missing_cols = [col for col in required_cols if col not in df.columns]
        if missing_cols:
            logger.warning(f"Missing required columns: {missing_cols}")
        
        logger.info(f"Validated and cleaned data: {len(df)} records remaining")
        return df
    
    def filter_by_month(self, df: pd.DataFrame, month_name: str) -> pd.DataFrame:
        """
        Filter DataFrame to a specific month range.
        
        Args:
            df: DataFrame with Timestamp column
            month_name: Month name for logging
            
        Returns:
            Filtered DataFrame for the month
        """
        if df.empty:
            return df
        
        if len(df) == 0:
            return df
        
        # Determine date range from data
        start_date = df['Timestamp'].min().replace(day=1, hour=0, minute=0, second=0)
        if start_date.month == 12:
            end_date = start_date.replace(year=start_date.year + 1, month=1)
        else:
            end_date = start_date.replace(month=start_date.month + 1)
        
        filtered = df[(df['Timestamp'] >= start_date) & (df['Timestamp'] < end_date)].copy()
        logger.info(f"Filtered {month_name}: {len(filtered)} records from {start_date.date()} to {end_date.date()}")
        
        return filtered
    
    def ingest_month_data(self, csv_path: str, month_name: str) -> pd.DataFrame:
        """
        Complete ingestion pipeline for a single month.
        
        Args:
            csv_path: Path to CSV file
            month_name: Month name for logging
            
        Returns:
            Cleaned and validated DataFrame
        """
        # Load raw data
        df = self.load_raw_csv(csv_path)
        
        if df.empty:
            logger.warning(f"No data loaded from {csv_path}")
            return df
        
        # Validate and clean
        df = self.validate_and_clean(df)
        
        # Filter by month
        df = self.filter_by_month(df, month_name)
        
        return df

