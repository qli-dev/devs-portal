import requests
from typing import List, Optional
from datetime import datetime
import os
from dotenv import load_dotenv
from ..models.repository import Repository, Release

load_dotenv()

class GitHubService:
    def __init__(self):
        self.base_url = os.getenv("GITHUB_API_BASE_URL", "https://api.github.com")
        self.repos = os.getenv("GITHUB_REPOS", "").split(",")
        
    def _make_request(self, url: str) -> Optional[dict]:
        """Make a request to GitHub API with error handling"""
        try:
            response = requests.get(url, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error fetching data from {url}: {e}")
            return None
    
    def _parse_release(self, release_data: dict) -> Release:
        """Parse GitHub release data into Release model"""
        return Release(
            tag_name=release_data.get("tag_name", ""),
            name=release_data.get("name", ""),
            published_at=datetime.fromisoformat(release_data.get("published_at", "").replace("Z", "+00:00")),
            body=release_data.get("body", ""),
            html_url=release_data.get("html_url", ""),
            author=release_data.get("author", {}).get("login", ""),
            prerelease=release_data.get("prerelease", False),
            draft=release_data.get("draft", False),
            assets=release_data.get("assets", [])
        )
    
    def get_repository_info(self, repo_name: str) -> Optional[Repository]:
        """Get repository information from GitHub API"""
        url = f"{self.base_url}/repos/{repo_name}"
        repo_data = self._make_request(url)
        
        if not repo_data:
            return None
            
        latest_release = self.get_latest_release(repo_name)
        
        return Repository(
            name=repo_data.get("name", ""),
            full_name=repo_data.get("full_name", ""),
            description=repo_data.get("description"),
            html_url=repo_data.get("html_url", ""),
            language=repo_data.get("language"),
            stargazers_count=repo_data.get("stargazers_count", 0),
            forks_count=repo_data.get("forks_count", 0),
            open_issues_count=repo_data.get("open_issues_count", 0),
            updated_at=datetime.fromisoformat(repo_data.get("updated_at", "").replace("Z", "+00:00")),
            latest_release=latest_release
        )
    
    def get_releases(self, repo_name: str, limit: int = 10) -> List[Release]:
        """Get releases for a repository"""
        url = f"{self.base_url}/repos/{repo_name}/releases"
        releases_data = self._make_request(url)
        
        if not releases_data:
            return []
            
        releases = []
        for release_data in releases_data[:limit]:
            if not release_data.get("draft", False):  # Skip draft releases
                releases.append(self._parse_release(release_data))
                
        return releases
    
    def get_latest_release(self, repo_name: str) -> Optional[Release]:
        """Get the latest release for a repository"""
        url = f"{self.base_url}/repos/{repo_name}/releases/latest"
        release_data = self._make_request(url)
        
        if not release_data:
            return None
            
        return self._parse_release(release_data)
    
    def get_all_repositories(self) -> List[Repository]:
        """Get information for all configured repositories"""
        repositories = []
        for repo_name in self.repos:
            repo_name = repo_name.strip()
            if repo_name:
                repo_info = self.get_repository_info(repo_name)
                if repo_info:
                    repositories.append(repo_info)
        return repositories
    
    def get_all_latest_releases(self) -> List[Release]:
        """Get latest releases from all repositories"""
        releases = []
        for repo_name in self.repos:
            repo_name = repo_name.strip()
            if repo_name:
                latest_release = self.get_latest_release(repo_name)
                if latest_release:
                    releases.append(latest_release)
        return sorted(releases, key=lambda x: x.published_at, reverse=True)
