from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class Release(BaseModel):
    tag_name: str
    name: str
    published_at: datetime
    body: str
    html_url: str
    author: str
    prerelease: bool
    draft: bool
    assets: List[dict] = []


class Repository(BaseModel):
    name: str
    full_name: str
    description: Optional[str]
    html_url: str
    language: Optional[str]
    stargazers_count: int
    forks_count: int
    open_issues_count: int
    updated_at: datetime
    latest_release: Optional[Release] = None
    releases: List[Release] = []


class EmailSubscription(BaseModel):
    email: str
    subscribed_at: datetime
    active: bool = True
