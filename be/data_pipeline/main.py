"""
Pipeline Runner Module
Orchestrates the complete data pipeline: ingestion -> transformation -> feature engineering -> generation.
"""
import sys
import pandas as pd
from pathlib import Path
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
import json
import logging

# Handle both relative imports (when run as module) and absolute imports (when run directly)
try:
    from .data_ingestion import MesaDataIngestion
    from .data_transformation import DataTransformation
    from .feature_engineering import FeatureEngineering
    from .profile_generation import CommunityProfileGenerator, UserProfileGenerator
except ImportError:
    # Running as script directly - add parent directory to path
    script_dir = Path(__file__).parent
    be_dir = script_dir.parent
    project_root = be_dir.parent
    sys.path.insert(0, str(project_root))
    sys.path.insert(0, str(be_dir))
    from data_pipeline.data_ingestion import MesaDataIngestion
    from data_pipeline.data_transformation import DataTransformation
    from data_pipeline.feature_engineering import FeatureEngineering
    from data_pipeline.profile_generation import CommunityProfileGenerator, UserProfileGenerator

logger = logging.getLogger(__name__)


class DataPipelineRunner:
    """Orchestrates the complete data processing pipeline."""
    
    def __init__(self):
        """Initialize the pipeline runner with all stages."""
        self.ingestion = MesaDataIngestion()
        self.transformation = DataTransformation()
        self.feature_engineering = FeatureEngineering()
        self.community_generator = CommunityProfileGenerator()
        self.user_generator = UserProfileGenerator()
    
    def _calculate_coherence_percentage(self, community_total: float, user_total: float) -> float:
        """
        Calculate coherence percentage between community and user totals.
        
        Args:
            community_total: Community-level total
            user_total: Sum of user-level totals
            
        Returns:
            Coherence percentage (0-100, or can be negative for invalid data)
        """
        if abs(community_total) < 0.01 and abs(user_total) < 0.01:
            return 100.0  # Both zero = perfect match
        
        if abs(community_total) < 0.01:
            # Community total is zero but users have data - invalid
            return -9999.0
        
        diff = abs(community_total - user_total)
        coherence_pct = 100 * (1 - diff / abs(community_total))
        return round(coherence_pct, 2)
    
    def _calculate_average_coherence(self, coherence_values: List[float]) -> float:
        """
        Calculate average coherence, excluding invalid values (negative or extreme).
        
        Args:
            coherence_values: List of coherence percentages
            
        Returns:
            Average coherence percentage (excluding invalid values)
        """
        # Filter out invalid values (negative or extreme values)
        valid_values = [v for v in coherence_values if 0 <= v <= 100]
        
        if not valid_values:
            return 0.0
        
        return round(sum(valid_values) / len(valid_values), 2)
    
    def _calculate_energy_insights(self, summaries: List[Dict]) -> Dict[str, Any]:
        """
        Calculate energy insights: self-sufficiency, P2P trading viability, surplus periods.
        
        Args:
            summaries: List of monthly summaries
            
        Returns:
            Dictionary with energy insights
        """
        # Filter to only valid months for insights
        valid_summaries = [s for s in summaries if s.get('validation', {}).get('is_valid', True)]
        
        if not valid_summaries:
            return {
                'self_sufficiency_pct': 0.0,
                'total_solar_kwh': 0.0,
                'total_consumption_kwh': 0.0,
                'external_dependency_pct': 100.0,
                'p2p_trading_viability': {'viable_periods': 0, 'total_periods': 0, 'viability_pct': 0.0, 'note': 'No valid data'},
                'surplus_months': [],
                'deficit_months': [],
                'interpretation': {'self_sufficiency_status': 'Unknown', 'trading_viability': 'Unknown', 'requires_temporal_balancing': True, 'recommendations': ['No valid data available']}
            }
        
        grand_totals = {
            'total_solar_kwh': sum(s['community_totals']['total_solar_kwh'] for s in valid_summaries),
            'total_consumption_kwh': sum(s['community_totals']['total_consumption_kwh'] for s in valid_summaries),
        }
        
        # Calculate self-sufficiency ratio
        total_solar = grand_totals['total_solar_kwh']
        total_consumption = grand_totals['total_consumption_kwh']
        self_sufficiency_pct = (total_solar / total_consumption * 100) if total_consumption > 0 else 0.0
        
        # Identify surplus months (solar > consumption)
        surplus_months = []
        deficit_months = []
        for s in valid_summaries:
            solar = s['community_totals']['total_solar_kwh']
            consumption = s['community_totals']['total_consumption_kwh']
            if solar > consumption and consumption > 0:  # Has surplus and valid consumption
                surplus_months.append({
                    'period': s['period'],
                    'solar_kwh': round(solar, 2),
                    'consumption_kwh': round(consumption, 2),
                    'surplus_kwh': round(solar - consumption, 2),
                    'surplus_pct': round((solar - consumption) / consumption * 100, 2) if consumption > 0 else 0
                })
            elif consumption > 0:  # Deficit month (solar < consumption or no solar)
                deficit_months.append({
                    'period': s['period'],
                    'solar_kwh': round(solar, 2),
                    'consumption_kwh': round(consumption, 2),
                    'deficit_kwh': round(consumption - solar, 2),
                    'deficit_pct': round((consumption - solar) / consumption * 100, 2) if consumption > 0 else 0
                })
        
        # Calculate P2P trading viability (only from valid months with consumption > 0)
        p2p_viable_periods = len(surplus_months)
        total_periods = len([s for s in valid_summaries if s['community_totals']['total_consumption_kwh'] > 0])
        p2p_viability_pct = (p2p_viable_periods / total_periods * 100) if total_periods > 0 else 0.0
        
        return {
            'self_sufficiency_pct': round(self_sufficiency_pct, 2),
            'total_solar_kwh': round(total_solar, 2),
            'total_consumption_kwh': round(total_consumption, 2),
            'external_dependency_pct': round(100 - self_sufficiency_pct, 2),
            'p2p_trading_viability': {
                'viable_periods': p2p_viable_periods,
                'total_periods': total_periods,
                'viability_pct': round(p2p_viability_pct, 2),
                'note': 'P2P trading viable when surplus exists. Temporal balancing (storage/banking) needed for long-term viability.'
            },
            'surplus_months': surplus_months[:5],  # Top 5 surplus months
            'deficit_months': deficit_months[:5] if deficit_months else [],  # Top 5 deficit months
            'interpretation': {
                'self_sufficiency_status': 'High' if self_sufficiency_pct >= 80 else 'Medium' if self_sufficiency_pct >= 40 else 'Low',
                'trading_viability': 'High' if p2p_viability_pct >= 50 else 'Medium' if p2p_viability_pct >= 25 else 'Low',
                'requires_temporal_balancing': self_sufficiency_pct < 50 or p2p_viability_pct < 30,
                'recommendations': [rec for rec in [
                    'Consider energy storage/banking for deficit periods' if self_sufficiency_pct < 50 else None,
                    'High simultaneity needed between generation and demand' if p2p_viability_pct < 30 else None,
                    'Focus on surplus periods for P2P trading' if surplus_months else 'No surplus periods found'
                ] if rec is not None]
            }
        }
    
    def _calculate_community_energy_insights(self, summaries: List[Dict]) -> Dict[str, Any]:
        """
        Calculate energy insights for community data: self-sufficiency, P2P trading viability, surplus periods.
        
        Args:
            summaries: List of monthly community summaries
            
        Returns:
            Dictionary with energy insights
        """
        # Filter to only valid months for insights
        valid_summaries = [s for s in summaries if s.get('validation', {}).get('is_valid', True)]
        
        if not valid_summaries:
            return {
                'self_sufficiency_pct': 0.0,
                'total_solar_kwh': 0.0,
                'total_consumption_kwh': 0.0,
                'external_dependency_pct': 100.0,
                'p2p_trading_viability': {'viable_periods': 0, 'total_periods': 0, 'viability_pct': 0.0, 'note': 'No valid data'},
                'surplus_months': [],
                'deficit_months': [],
                'interpretation': {'self_sufficiency_status': 'Unknown', 'trading_viability': 'Unknown', 'requires_temporal_balancing': True, 'recommendations': ['No valid data available']}
            }
        
        grand_totals = {
            'total_solar_kwh': sum(s['energy_totals']['total_solar_kwh'] for s in valid_summaries),
            'total_consumption_kwh': sum(s['energy_totals']['total_consumption_kwh'] for s in valid_summaries),
        }
        
        # Calculate self-sufficiency ratio
        total_solar = grand_totals['total_solar_kwh']
        total_consumption = grand_totals['total_consumption_kwh']
        self_sufficiency_pct = (total_solar / total_consumption * 100) if total_consumption > 0 else 0.0
        
        # Identify surplus months (solar > consumption)
        surplus_months = []
        deficit_months = []
        for s in valid_summaries:
            solar = s['energy_totals']['total_solar_kwh']
            consumption = s['energy_totals']['total_consumption_kwh']
            if solar > consumption and consumption > 0:  # Has surplus and valid consumption
                surplus_months.append({
                    'period': s['period'],
                    'solar_kwh': round(solar, 2),
                    'consumption_kwh': round(consumption, 2),
                    'surplus_kwh': round(solar - consumption, 2),
                    'surplus_pct': round((solar - consumption) / consumption * 100, 2) if consumption > 0 else 0
                })
            elif consumption > 0:  # Deficit month (solar < consumption or no solar)
                deficit_months.append({
                    'period': s['period'],
                    'solar_kwh': round(solar, 2),
                    'consumption_kwh': round(consumption, 2),
                    'deficit_kwh': round(consumption - solar, 2),
                    'deficit_pct': round((consumption - solar) / consumption * 100, 2) if consumption > 0 else 0
                })
        
        # Calculate P2P trading viability (only from valid months with consumption > 0)
        p2p_viable_periods = len(surplus_months)
        total_periods = len([s for s in valid_summaries if s['energy_totals']['total_consumption_kwh'] > 0])
        p2p_viability_pct = (p2p_viable_periods / total_periods * 100) if total_periods > 0 else 0.0
        
        return {
            'self_sufficiency_pct': round(self_sufficiency_pct, 2),
            'total_solar_kwh': round(total_solar, 2),
            'total_consumption_kwh': round(total_consumption, 2),
            'external_dependency_pct': round(100 - self_sufficiency_pct, 2),
            'p2p_trading_viability': {
                'viable_periods': p2p_viable_periods,
                'total_periods': total_periods,
                'viability_pct': round(p2p_viability_pct, 2),
                'note': 'P2P trading viable when surplus exists. Temporal balancing (storage/banking) needed for long-term viability.'
            },
            'surplus_months': surplus_months[:5],  # Top 5 surplus months
            'deficit_months': deficit_months[:5] if deficit_months else [],  # Top 5 deficit months
            'interpretation': {
                'self_sufficiency_status': 'High' if self_sufficiency_pct >= 80 else 'Medium' if self_sufficiency_pct >= 40 else 'Low',
                'trading_viability': 'High' if p2p_viability_pct >= 50 else 'Medium' if p2p_viability_pct >= 25 else 'Low',
                'requires_temporal_balancing': self_sufficiency_pct < 50 or p2p_viability_pct < 30,
                'recommendations': [rec for rec in [
                    'Consider energy storage/banking for deficit periods' if self_sufficiency_pct < 50 else None,
                    'High simultaneity needed between generation and demand' if p2p_viability_pct < 30 else None,
                    'Focus on surplus periods for P2P trading' if surplus_months else 'No surplus periods found'
                ] if rec is not None]
            }
        }
    
    def process_single_month(
        self,
        csv_path: Path,
        month_name: str,
        output_dir: Path,
        n_users: Optional[int] = None,
        profiles: Optional[List[Dict]] = None
    ) -> Tuple[Optional[Dict], Optional[Dict], Optional[List[Dict]]]:
        """
        Process a single month through the complete pipeline.
        
        Args:
            csv_path: Path to raw Mesa Del Sol CSV file
            month_name: Month name for logging and file naming
            output_dir: Output directory for generated files
            n_users: Number of users (determined automatically if None)
            profiles: User profiles list (created automatically if None)
            
        Returns:
            Tuple of (user_summary_dict, community_summary_dict, updated_profiles_list) or (None, None, None) if error
        """
        logger.info(f"{'=' * 80}")
        logger.info(f"PROCESSING: {month_name}")
        logger.info("=" * 80)
        
        try:
            # STAGE 1: DATA INGESTION
            logger.info(f"[STAGE 1] Data Ingestion: {csv_path.name}")
            raw_df = self.ingestion.ingest_month_data(str(csv_path), month_name)
            
            if raw_df.empty:
                logger.warning(f"No data found for {month_name}, skipping...")
                return None, None, None
            
            # STAGE 2: DATA TRANSFORMATION
            logger.info(f"[STAGE 2] Data Transformation: Aggregating to hourly intervals")
            transformed_df = self.transformation.transform_month_data(raw_df)
            
            if transformed_df.empty:
                logger.warning(f"Transformation failed for {month_name}, skipping...")
                return None, None, None
            
            # STAGE 3: FEATURE ENGINEERING
            logger.info(f"[STAGE 3] Feature Engineering: Calculating derived metrics")
            feature_df = self.feature_engineering.engineer_features(transformed_df)
            
            if feature_df.empty:
                logger.warning(f"Feature engineering failed for {month_name}, skipping...")
                return None, None, None
            
            # STAGE 4A: GENERATE COMMUNITY PROFILE
            logger.info(f"[STAGE 4A] Generating Community Dashboard Data")
            community_df, comm_summary = self.community_generator.generate_community_dashboard_data(
                feature_df, month_name, output_dir
            )
            
            # STAGE 4B: GENERATE USER PROFILES
            logger.info(f"[STAGE 4B] Generating User Profiles (Bottom-up approach)")
            
            # Determine user count and create profiles (first time only)
            if n_users is None:
                n_users = self.user_generator.determine_optimal_user_count(community_df)
            
            if profiles is None:
                profiles = self.user_generator.create_user_profiles(n_users)
            
            # Generate user profiles
            user_df, updated_profiles = self.user_generator.generate_user_profiles_from_community(
                community_df, profiles, month_name, output_dir
            )
            
            # Note: Marketplace, Demand Response, and Leaderboard data are now generated
            # dynamically by backend services, not pre-generated here.
            
            # Create community summary with validation
            comm_summary_full = {
                'generation_date': datetime.now().isoformat(),
                'period': month_name,
                'total_intervals': comm_summary['total_intervals'],
                'energy_totals': comm_summary['energy_totals'],
                'averages': comm_summary['averages'],
                'validation': {
                    'has_negative_solar': comm_summary['energy_totals']['total_solar_kwh'] < 0,
                    'has_negative_carbon': comm_summary['energy_totals']['total_carbon_offset_kg'] < 0,
                    'has_zero_totals': (comm_summary['energy_totals']['total_solar_kwh'] == 0 and 
                                       comm_summary['energy_totals']['total_consumption_kwh'] == 0),
                    'is_valid': True
                }
            }
            
            # Validate community data quality
            comm_validation = comm_summary_full['validation']
            if comm_validation['has_negative_solar'] or comm_validation['has_negative_carbon'] or comm_validation['has_zero_totals']:
                comm_validation['is_valid'] = False
                logger.error(f"[INVALID] {month_name} - Community data quality issues detected")
            
            # Save community summary JSON
            month_safe = month_name.replace(' ', '_').replace('/', '_')
            comm_summary_json = output_dir / "community_dashboard" / f"community_dashboard_summary_{month_safe}.json"
            comm_summary_json.parent.mkdir(parents=True, exist_ok=True)
            with open(comm_summary_json, 'w') as f:
                json.dump(comm_summary_full, f, indent=2, default=str)
            
            # Create user summary
            user_summary = {
                'generation_date': datetime.now().isoformat(),
                'period': month_name,
                'total_users': n_users,
                'user_types': {
                    'Prosumer': sum(1 for p in updated_profiles if p['user_type'] == 'Prosumer'),
                    'Consumer': sum(1 for p in updated_profiles if p['user_type'] == 'Consumer'),
                },
                'community_totals': comm_summary['energy_totals'],
                'user_totals': {
                    'total_solar_kwh': round(user_df['solar_generation_kwh'].sum(), 2),
                    'total_consumption_kwh': round(user_df['consumption_kwh'].sum(), 2),
                    'total_carbon_offset_kg': round(user_df['carbon_offset_kg'].sum(), 2),
                },
                'coherence_check': {
                    'solar_match_pct': self._calculate_coherence_percentage(
                        comm_summary['energy_totals']['total_solar_kwh'],
                        user_df['solar_generation_kwh'].sum()
                    ),
                    'consumption_match_pct': self._calculate_coherence_percentage(
                        comm_summary['energy_totals']['total_consumption_kwh'],
                        user_df['consumption_kwh'].sum()
                    ),
                },
                'validation': {
                    'has_negative_solar': comm_summary['energy_totals']['total_solar_kwh'] < 0,
                    'has_negative_carbon': comm_summary['energy_totals']['total_carbon_offset_kg'] < 0,
                    'has_zero_user_totals': (user_df['solar_generation_kwh'].sum() == 0 and 
                                            user_df['consumption_kwh'].sum() == 0),
                    'is_valid': True
                }
            }
            
            # Save user summary JSON
            month_safe = month_name.replace(' ', '_').replace('/', '_')
            user_summary_json = output_dir / "user_profiles" / f"user_profiles_summary_{month_safe}.json"
            with open(user_summary_json, 'w') as f:
                json.dump(user_summary, f, indent=2, default=str)
            
            # Validate user data quality
            user_validation = user_summary['validation']
            if user_validation['has_negative_solar'] or user_validation['has_negative_carbon'] or user_validation['has_zero_user_totals']:
                user_validation['is_valid'] = False
                logger.error(f"[INVALID] {month_name} - User data quality issues detected:")
                if user_validation['has_negative_solar']:
                    logger.error(f"  - Negative solar generation: {comm_summary['energy_totals']['total_solar_kwh']:.2f} kWh")
                if user_validation['has_negative_carbon']:
                    logger.error(f"  - Negative carbon offset: {comm_summary['energy_totals']['total_carbon_offset_kg']:.2f} kg")
                if user_validation['has_zero_user_totals']:
                    logger.error(f"  - Zero user totals (possible data corruption)")
            else:
                logger.info(f"[OK] {month_name} - Coherence: Solar {user_summary['coherence_check']['solar_match_pct']:.1f}%, Consumption {user_summary['coherence_check']['consumption_match_pct']:.1f}%")
            
            return user_summary, comm_summary_full, updated_profiles
            
        except Exception as e:
            logger.error(f"Failed to process {month_name}: {e}", exc_info=True)
            return None, None, None
    
    def run_pipeline(
        self,
        data_dir: Path,
        output_dir: Path,
        monthly_files: List[Tuple[str, str]]
    ) -> Dict:
        """
        Run the complete pipeline for all months.
        
        Args:
            data_dir: Directory containing raw CSV files
            output_dir: Output directory for generated files
            monthly_files: List of (filename, month_name) tuples
            
        Returns:
            Combined summary dictionary
        """
        logger.info("=" * 80)
        logger.info("ENERGY SQUARE DATA PIPELINE")
        logger.info("Bottom-up approach: User totals = Community totals")
        logger.info("=" * 80)
        
        all_user_summaries = []
        all_community_summaries = []
        n_users = None
        profiles = None
        
        for csv_file, month_name in monthly_files:
            csv_path = data_dir / csv_file
            
            if not csv_path.exists():
                logger.warning(f"File not found: {csv_file}, skipping...")
                continue
            
            user_summary, comm_summary, profiles = self.process_single_month(csv_path, month_name, output_dir, n_users, profiles)
            
            if user_summary and comm_summary:
                all_user_summaries.append(user_summary)
                all_community_summaries.append(comm_summary)
                
                if n_users is None:
                    n_users = user_summary['total_users']
        
        # Create combined user summary
        if all_user_summaries:
            # Create combined user summary
            combined_user_summary = {
                'generation_date': datetime.now().isoformat(),
                'period': f"{monthly_files[0][1]} - {monthly_files[-1][1]}",
                'total_months': len(all_user_summaries),
                'total_users': n_users,
                'months_processed': [s['period'] for s in all_user_summaries],
                'monthly_summaries': all_user_summaries,
                'grand_totals': {
                    'total_solar_kwh': round(sum(s['community_totals']['total_solar_kwh'] for s in all_user_summaries), 2),
                    'total_consumption_kwh': round(sum(s['community_totals']['total_consumption_kwh'] for s in all_user_summaries), 2),
                    'total_carbon_offset_kg': round(sum(s['community_totals']['total_carbon_offset_kg'] for s in all_user_summaries), 2),
                },
                'average_coherence': {
                    'solar_match_pct': self._calculate_average_coherence([s['coherence_check']['solar_match_pct'] for s in all_user_summaries]),
                    'consumption_match_pct': self._calculate_average_coherence([s['coherence_check']['consumption_match_pct'] for s in all_user_summaries]),
                },
                'data_quality': {
                    'total_months': len(all_user_summaries),
                    'valid_months': sum(1 for s in all_user_summaries if s.get('validation', {}).get('is_valid', True)),
                    'invalid_months': [s['period'] for s in all_user_summaries if not s.get('validation', {}).get('is_valid', True)],
                },
                'energy_insights': self._calculate_energy_insights(all_user_summaries)
            }
            
            # Save combined user summary
            combined_user_summary_json = output_dir / "user_profiles" / "user_profiles_all_months_summary.json"
            with open(combined_user_summary_json, 'w') as f:
                json.dump(combined_user_summary, f, indent=2, default=str)
            
            # Create combined community summary
            combined_comm_summary = {
                'generation_date': datetime.now().isoformat(),
                'period': f"{monthly_files[0][1]} - {monthly_files[-1][1]}",
                'total_months': len(all_community_summaries),
                'months_processed': [s['period'] for s in all_community_summaries],
                'monthly_summaries': all_community_summaries,
                'grand_totals': {
                    'total_solar_kwh': round(sum(s['energy_totals']['total_solar_kwh'] for s in all_community_summaries), 2),
                    'total_consumption_kwh': round(sum(s['energy_totals']['total_consumption_kwh'] for s in all_community_summaries), 2),
                    'total_carbon_offset_kg': round(sum(s['energy_totals']['total_carbon_offset_kg'] for s in all_community_summaries), 2),
                },
                'grand_averages': {
                    'avg_solar_kw': round(sum(s['averages']['avg_solar_kw'] for s in all_community_summaries) / len(all_community_summaries), 2) if all_community_summaries else 0,
                    'avg_consumption_kw': round(sum(s['averages']['avg_consumption_kw'] for s in all_community_summaries) / len(all_community_summaries), 2) if all_community_summaries else 0,
                },
                'data_quality': {
                    'total_months': len(all_community_summaries),
                    'valid_months': sum(1 for s in all_community_summaries if s.get('validation', {}).get('is_valid', True)),
                    'invalid_months': [s['period'] for s in all_community_summaries if not s.get('validation', {}).get('is_valid', True)],
                },
                'energy_insights': self._calculate_community_energy_insights(all_community_summaries)
            }
            
            # Save combined community summary
            combined_comm_summary_json = output_dir / "community_dashboard" / "community_dashboard_all_months_summary.json"
            combined_comm_summary_json.parent.mkdir(parents=True, exist_ok=True)
            with open(combined_comm_summary_json, 'w') as f:
                json.dump(combined_comm_summary, f, indent=2, default=str)
            
            # Log summary with energy insights
            user_insights = combined_user_summary.get('energy_insights', {})
            comm_insights = combined_comm_summary.get('energy_insights', {})
            
            logger.info("\n" + "=" * 80)
            logger.info("PIPELINE COMPLETE")
            logger.info("=" * 80)
            logger.info(f"Processed {len(all_user_summaries)} months")
            logger.info(f"Total users: {n_users}")
            
            logger.info(f"\n{'=' * 80}")
            logger.info("COMMUNITY DATA SUMMARY")
            logger.info(f"{'=' * 80}")
            logger.info(f"Data Quality: {combined_comm_summary['data_quality']['valid_months']}/{combined_comm_summary['data_quality']['total_months']} valid months")
            if combined_comm_summary['data_quality']['invalid_months']:
                logger.warning(f"Invalid months: {', '.join(combined_comm_summary['data_quality']['invalid_months'])}")
            
            logger.info(f"\nCommunity Energy Totals:")
            logger.info(f"  Total Solar: {combined_comm_summary['grand_totals']['total_solar_kwh']:.2f} kWh")
            logger.info(f"  Total Consumption: {combined_comm_summary['grand_totals']['total_consumption_kwh']:.2f} kWh")
            logger.info(f"  Total Carbon Offset: {combined_comm_summary['grand_totals']['total_carbon_offset_kg']:.2f} kg CO₂")
            logger.info(f"  Avg Solar: {combined_comm_summary['grand_averages']['avg_solar_kw']:.2f} kW")
            logger.info(f"  Avg Consumption: {combined_comm_summary['grand_averages']['avg_consumption_kw']:.2f} kW")
            
            logger.info(f"\nCommunity Energy Insights:")
            logger.info(f"  Self-Sufficiency: {comm_insights.get('self_sufficiency_pct', 0):.1f}% (Status: {comm_insights.get('interpretation', {}).get('self_sufficiency_status', 'Unknown')})")
            logger.info(f"  External Dependency: {comm_insights.get('external_dependency_pct', 0):.1f}%")
            logger.info(f"  P2P Trading Viability: {comm_insights.get('p2p_trading_viability', {}).get('viability_pct', 0):.1f}% ({comm_insights.get('p2p_trading_viability', {}).get('viable_periods', 0)}/{comm_insights.get('p2p_trading_viability', {}).get('total_periods', 0)} periods)")
            logger.info(f"  Trading Status: {comm_insights.get('interpretation', {}).get('trading_viability', 'Unknown')}")
            
            if comm_insights.get('surplus_months'):
                logger.info(f"\n  Surplus Months (P2P Trading Viable):")
                for month in comm_insights['surplus_months'][:3]:
                    logger.info(f"    - {month['period']}: {month['surplus_kwh']:.1f} kWh surplus ({month['surplus_pct']:.1f}%)")
            
            logger.info(f"\n{'=' * 80}")
            logger.info("USER DATA SUMMARY")
            logger.info(f"{'=' * 80}")
            logger.info(f"Data Quality: {combined_user_summary['data_quality']['valid_months']}/{combined_user_summary['data_quality']['total_months']} valid months")
            if combined_user_summary['data_quality']['invalid_months']:
                logger.warning(f"Invalid months: {', '.join(combined_user_summary['data_quality']['invalid_months'])}")
            
            logger.info(f"\nUser Energy Totals:")
            logger.info(f"  Total Solar: {combined_user_summary['grand_totals']['total_solar_kwh']:.2f} kWh")
            logger.info(f"  Total Consumption: {combined_user_summary['grand_totals']['total_consumption_kwh']:.2f} kWh")
            logger.info(f"  Total Carbon Offset: {combined_user_summary['grand_totals']['total_carbon_offset_kg']:.2f} kg CO₂")
            
            logger.info(f"\nCoherence: Solar {combined_user_summary['average_coherence']['solar_match_pct']:.2f}%, Consumption {combined_user_summary['average_coherence']['consumption_match_pct']:.2f}%")
            
            if user_insights.get('interpretation', {}).get('requires_temporal_balancing'):
                logger.warning(f"\n  ⚠️  Temporal Balancing Required:")
                for rec in user_insights.get('interpretation', {}).get('recommendations', []):
                    if rec:
                        logger.warning(f"    - {rec}")
            
            return combined_user_summary
        
        return {}


def main():
    """Main entry point for the data pipeline."""
    import sys
    from pathlib import Path
    
    # Setup logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Determine paths
    script_path = Path(__file__).parent  # be/data_pipeline
    be_path = script_path.parent  # be/
    project_root = be_path.parent  # project root (ML_Projects/energy_square)
    
    # Support multiple locations, but prioritize be/artifacts
    if (be_path / "artifacts" / "data_ingestion").exists():
        # Primary location: be/artifacts
        data_dir = be_path / "artifacts" / "data_ingestion"
        output_dir = be_path / "artifacts"
    elif (project_root / "data" / "artifacts" / "data_ingestion").exists():
        # Fallback: data/artifacts (standalone)
        data_dir = project_root / "data" / "artifacts" / "data_ingestion"
        output_dir = project_root / "data" / "artifacts"
    elif (be_path / "app" / "artifacts" / "data_ingestion").exists():
        # Fallback: be/app/artifacts (old location)
        data_dir = be_path / "app" / "artifacts" / "data_ingestion"
        output_dir = be_path / "app" / "artifacts"
    else:
        # Default to be/artifacts (create if doesn't exist)
        data_dir = be_path / "artifacts" / "data_ingestion"
        output_dir = be_path / "artifacts"
    
    # Define monthly files
    monthly_files = [
        ("May_2022.csv", "May 2022"),
        ("Jun_2022.csv", "June 2022"),
        ("Jul_2022.csv", "July 2022"),
        ("Aug_2022.csv", "August 2022"),
        ("Sep_2022.csv", "September 2022"),
        ("Oct_2022.csv", "October 2022"),
        ("Nov_2022.csv", "November 2022"),
        ("Dec_2022.csv", "December 2022"),
        ("Jan_2023.csv", "January 2023"),
        ("Feb_2023.csv", "February 2023"),
        ("Mar_2023.csv", "March 2023"),
        ("Apr_2023.csv", "April 2023"),
        ("May_2023.csv", "May 2023"),
        ("Jun_2023.csv", "June 2023"),
        ("Jul_2023.csv", "July 2023"),
    ]
    
    # Run pipeline
    runner = DataPipelineRunner()
    combined_summary = runner.run_pipeline(data_dir, output_dir, monthly_files)
    
    if combined_summary:
        logger.info(f"\nGrand Totals (All Months):")
        logger.info(f"  Total Solar: {combined_summary['grand_totals']['total_solar_kwh']:.2f} kWh")
        logger.info(f"  Total Consumption: {combined_summary['grand_totals']['total_consumption_kwh']:.2f} kWh")
        logger.info(f"  Total Carbon Offset: {combined_summary['grand_totals']['total_carbon_offset_kg']:.2f} kg CO₂")


if __name__ == "__main__":
    main()

