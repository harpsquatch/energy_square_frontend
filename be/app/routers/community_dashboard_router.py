"""
Analytics API Endpoints for Energy Square Platform

This module provides analytics endpoints that serve data to the frontend
without requiring authentication or database dependencies.
"""

from fastapi import APIRouter, HTTPException, status
from app.services.community_dashboard_service import CommunityDashboardService
from app.schemas.community_dashboard_schema import CommunityDashboardData
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize service
community_service = CommunityDashboardService()


@router.get("/presentation/community-dashboard", response_model=CommunityDashboardData)
async def get_community_dashboard_presentation_data(include_trends: bool = False, trends_days: int = 30):
    """
    Get community dashboard data - single endpoint that returns all CSV data.
    
    Includes:
    - Current energy flow (generation, consumption, net)
    - Storage network status
    - Grid interaction metrics (voltage, frequency, stability)
    - Carbon metrics
    - Optional: Energy trends for charts (if include_trends=true)
    """
    try:
        return await community_service.get_community_dashboard_data(include_trends=include_trends, trends_days=trends_days)
    except Exception as e:
        logger.error(f"Error getting community dashboard data: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get community dashboard data: {str(e)}"
        )


