from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List
import os
from dotenv import load_dotenv

from .services.github_service import GitHubService
from .services.subscription_service import SubscriptionService
from .models.repository import Repository, Release, EmailSubscription

load_dotenv()

app = FastAPI(
    title="Qubic Developer Portal API",
    description="API for the Qubic developer portal providing repository and release information",
    version="1.0.0"
)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

github_service = GitHubService()
subscription_service = SubscriptionService()

class SubscriptionRequest(BaseModel):
    email: EmailStr

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/")
def read_root():
    return {
        "message": "Qubic Developer Portal API",
        "version": "1.0.0",
        "endpoints": {
            "repositories": "/api/repositories",
            "releases": "/api/releases/latest",
            "subscriptions": "/api/subscriptions"
        }
    }

@app.get("/api/repositories", response_model=List[Repository])
def get_repositories():
    """Get all Qubic repositories with their information"""
    try:
        repositories = github_service.get_all_repositories()
        return repositories
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching repositories: {str(e)}")

@app.get("/api/repositories/{repo_name}/releases", response_model=List[Release])
def get_repository_releases(repo_name: str, limit: int = 10):
    """Get releases for a specific repository"""
    try:
        if "/" not in repo_name:
            repo_name = f"qubic/{repo_name}"
        
        releases = github_service.get_releases(repo_name, limit)
        if not releases:
            raise HTTPException(status_code=404, detail="Repository not found or no releases available")
        return releases
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching releases: {str(e)}")

@app.get("/api/releases/latest", response_model=List[Release])
def get_latest_releases():
    """Get latest releases from all repositories"""
    try:
        releases = github_service.get_all_latest_releases()
        return releases
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching latest releases: {str(e)}")

@app.post("/api/subscriptions")
def add_subscription(subscription: SubscriptionRequest):
    """Add email subscription for release notifications"""
    try:
        success = subscription_service.add_subscription(subscription.email)
        if success:
            return {
                "message": "Successfully subscribed to release notifications",
                "email": subscription.email
            }
        else:
            return {
                "message": "Email is already subscribed",
                "email": subscription.email
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error adding subscription: {str(e)}")

@app.get("/api/subscriptions", response_model=List[EmailSubscription])
def get_subscriptions():
    """Get all active subscriptions (admin endpoint)"""
    try:
        subscriptions = subscription_service.get_all_subscriptions()
        return subscriptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching subscriptions: {str(e)}")

@app.get("/api/subscriptions/count")
def get_subscription_count():
    """Get count of active subscriptions"""
    try:
        count = subscription_service.get_subscription_count()
        return {"count": count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching subscription count: {str(e)}")

@app.delete("/api/subscriptions/{email}")
def remove_subscription(email: str):
    """Remove email subscription"""
    try:
        success = subscription_service.remove_subscription(email)
        if success:
            return {"message": "Successfully unsubscribed", "email": email}
        else:
            raise HTTPException(status_code=404, detail="Email not found in subscriptions")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error removing subscription: {str(e)}")
