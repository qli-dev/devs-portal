import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { RepositoryCard } from './components/RepositoryCard';
import { EmailSubscription } from './components/EmailSubscription';
import { ReleaseList } from './components/ReleaseList';
import { Repository, apiService } from './services/api';
import { Loader2, AlertCircle } from 'lucide-react';

function App() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);

  useEffect(() => {
    const fetchRepositories = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.getRepositories();
        setRepositories(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch repositories');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRepositories();
  }, []);

  const handleViewReleases = (repoName: string) => {
    setSelectedRepo(repoName);
  };

  const handleBackToRepositories = () => {
    setSelectedRepo(null);
  };

  if (selectedRepo) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ReleaseList repoName={selectedRepo} onBack={handleBackToRepositories} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Qubic Products & Releases
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl">
            Explore the Qubic ecosystem of open-source blockchain products. 
            View the latest releases, changelogs, and subscribe to notifications 
            for new updates across all repositories.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading repositories...</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <div>
                  <h3 className="font-semibold text-red-800">Error Loading Data</h3>
                  <p className="text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {repositories.map((repo) => (
                <RepositoryCard
                  key={repo.full_name}
                  repository={repo}
                  onViewReleases={handleViewReleases}
                />
              ))}
            </div>

            <div className="border-t border-gray-200 pt-8">
              <div className="max-w-2xl mx-auto">
                <EmailSubscription />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
