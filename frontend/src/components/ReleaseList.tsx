import { useState, useEffect } from 'react';
import { Calendar, Tag, ExternalLink, ArrowLeft, User } from 'lucide-react';
import { Release } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { apiService } from '../services/api';

interface ReleaseListProps {
  repoName: string;
  onBack: () => void;
}

export function ReleaseList({ repoName, onBack }: ReleaseListProps) {
  const [releases, setReleases] = useState<Release[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReleases = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.getRepositoryReleases(repoName, 20);
        setReleases(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch releases');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReleases();
  }, [repoName]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatBody = (body: string) => {
    if (!body) return 'No release notes available';
    
    return body
      .replace(/^## (.+)$/gm, '<h3 class="font-semibold text-lg mb-2">$1</h3>')
      .replace(/^### (.+)$/gm, '<h4 class="font-medium text-base mb-1">$1</h4>')
      .replace(/^\* (.+)$/gm, '<li class="ml-4">$1</li>')
      .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
      .replace(/\n\n/g, '</p><p class="mb-2">')
      .replace(/^(.+)$/gm, '<p class="mb-2">$1</p>');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Repositories
          </Button>
          <h2 className="text-2xl font-bold text-gray-900">Loading releases...</h2>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Repositories
          </Button>
          <h2 className="text-2xl font-bold text-gray-900">Error Loading Releases</h2>
        </div>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-800">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Repositories
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Releases for qubic/{repoName}
          </h2>
          <p className="text-gray-600">{releases.length} releases found</p>
        </div>
      </div>

      {releases.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">No releases found for this repository.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {releases.map((release, index) => (
            <Card key={release.tag_name} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Tag className="w-5 h-5 text-blue-600" />
                      <CardTitle className="text-xl font-semibold text-gray-900">
                        {release.name || release.tag_name}
                      </CardTitle>
                      {index === 0 && (
                        <Badge className="bg-green-100 text-green-800">Latest</Badge>
                      )}
                      {release.prerelease && (
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          Pre-release
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(release.published_at)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{release.author}</span>
                      </div>
                    </div>
                  </div>
                  
                  <a
                    href={release.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              </CardHeader>

              <CardContent>
                <div 
                  className="prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: formatBody(release.body) }}
                />
                
                {release.assets && release.assets.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2">Downloads</h4>
                    <div className="flex flex-wrap gap-2">
                      {release.assets.map((asset: any) => (
                        <a
                          key={asset.id}
                          href={asset.browser_download_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-1 rounded-md text-sm bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                          {asset.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
