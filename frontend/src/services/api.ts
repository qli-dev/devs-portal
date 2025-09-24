const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface Repository {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  latest_release: Release | null;
  releases: Release[];
}

export interface Release {
  tag_name: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  author: string;
  prerelease: boolean;
  draft: boolean;
  assets: any[];
}

export interface EmailSubscription {
  email: string;
  subscribed_at: string;
  active: boolean;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async getRepositories(): Promise<Repository[]> {
    return this.request<Repository[]>('/api/repositories');
  }

  async getRepositoryReleases(repoName: string, limit: number = 10): Promise<Release[]> {
    return this.request<Release[]>(`/api/repositories/${repoName}/releases?limit=${limit}`);
  }

  async getLatestReleases(): Promise<Release[]> {
    return this.request<Release[]>('/api/releases/latest');
  }

  async addSubscription(email: string): Promise<{ message: string; email: string }> {
    return this.request('/api/subscriptions', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async getSubscriptions(): Promise<EmailSubscription[]> {
    return this.request<EmailSubscription[]>('/api/subscriptions');
  }

  async getSubscriptionCount(): Promise<{ count: number }> {
    return this.request<{ count: number }>('/api/subscriptions/count');
  }

  async removeSubscription(email: string): Promise<{ message: string; email: string }> {
    return this.request(`/api/subscriptions/${email}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
