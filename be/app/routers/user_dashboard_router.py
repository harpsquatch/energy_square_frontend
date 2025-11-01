from typing import Dict, Any
from fastapi import APIRouter, HTTPException
from app.services.user_dashboard_service import UserDashboardService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

user_dashboard_service = UserDashboardService()


@router.get("/user-dashboard")
async def get_user_dashboard(user_id: str = "demo", include_users: bool = False) -> Dict[str, Any]:
    """
    Get user dashboard data - single endpoint that returns all user CSV data.
    
    Args:
        user_id: The user ID to fetch dashboard data for
        include_users: If True, include the list of all available users (for initial load)
    """
    try:
        return await user_dashboard_service.get_user_dashboard(user_id, include_users=include_users)
    except Exception as e:
        logger.error(f"Error getting user dashboard: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to get user dashboard data")


@router.post("/initialize-sample-users")
async def initialize_sample_users():
    """Initialize sample users - placeholder (users come from CSV data)"""
    try:
        # Users are automatically discovered from CSV files
        users = user_dashboard_service.list_available_users()
        return {
            "status": "success",
            "message": f"Found {len(users)} users in profile data",
            "users": users
        }
    except Exception as e:
        logger.error(f"Error initializing sample users: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to initialize sample users")


