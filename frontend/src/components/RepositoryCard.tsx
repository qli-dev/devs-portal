import { ExternalLink, Star, GitFork, AlertCircle, Calendar, Tag } from 'lucide-react';
import { Repository } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface RepositoryCardProps {
  repository: Repository;
  onViewReleases: (repoName: string) => void;
}

export function RepositoryCard({ repository, onViewReleases }: RepositoryCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getLanguageColor = (language: string | null) => {
    const colors: Record<string, string> = {
      'C++': 'bg-pink-100 text-pink-800',
      'Go': 'bg-cyan-100 text-cyan-800',
      'TypeScript': 'bg-blue-100 text-blue-800',
      'JavaScript': 'bg-yellow-100 text-yellow-800',
      'Python': 'bg-green-100 text-green-800',
    };
    return colors[language || ''] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="h-full hover:shadow-lg transition-shadow duration-200">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-semibold text-gray-900 mb-2">
              {repository.name}
            </CardTitle>
            <CardDescription className="text-gray-600 mb-3">
              {repository.description || 'No description available'}
            </CardDescription>
          </div>
          <a
            href={repository.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {repository.language && (
            <Badge variant="secondary" className={getLanguageColor(repository.language)}>
              {repository.language}
            </Badge>
          )}
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4" />
            <span>{repository.stargazers_count}</span>
          </div>
          <div className="flex items-center space-x-1">
            <GitFork className="w-4 h-4" />
            <span>{repository.forks_count}</span>
          </div>
          {repository.open_issues_count > 0 && (
            <div className="flex items-center space-x-1">
              <AlertCircle className="w-4 h-4" />
              <span>{repository.open_issues_count}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {repository.latest_release ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Tag className="w-4 h-4 text-green-600" />
                <span className="font-semibold text-green-800">
                  {repository.latest_release.tag_name}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-green-600">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(repository.latest_release.published_at)}</span>
              </div>
            </div>
            <p className="text-sm text-green-700 mb-3 line-clamp-3">
              {repository.latest_release.body || 'No release notes available'}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-green-600">
                by {repository.latest_release.author}
              </span>
              <a
                href={repository.latest_release.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-800 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600 text-center">No releases available</p>
          </div>
        )}

        <Button
          onClick={() => onViewReleases(repository.name)}
          variant="outline"
          className="w-full"
        >
          View All Releases
        </Button>
      </CardContent>
    </Card>
  );
}
