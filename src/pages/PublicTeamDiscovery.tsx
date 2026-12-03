import { useState, useEffect } from 'react';
import { TeamService } from '@/services/teamService';
import { Team } from '@/types/team';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TeamDiscovery from '@/components/teams/TeamDiscovery';
import { Card, CardContent } from '@/components/ui/card';
import { Users, TrendingUp, Globe } from 'lucide-react';

export default function PublicTeamDiscoveryPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTeams: 0,
    activeTeams: 0,
    totalMembers: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const publicTeams = await TeamService.discoverTeams({});
        setTeams(publicTeams);
        
        // Calculate stats
        const totalMembers = publicTeams.reduce((sum, team) => sum + team.currentMembers, 0);
        
        setStats({
          totalTeams: publicTeams.length,
          activeTeams: publicTeams.filter(team => team.status === 'active').length,
          totalMembers
        });
      } catch (error) {
        console.error('Error fetching teams:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Discover Teams
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Find and join teams that match your skills and interests. Collaborate on challenges and build amazing projects together.
          </p>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-8">
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-4 text-center">
                <Users className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{stats.totalTeams}</div>
                <div className="text-xs text-muted-foreground">Teams</div>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-6 w-6 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{stats.activeTeams}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-4 text-center">
                <Globe className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">{stats.totalMembers}</div>
                <div className="text-xs text-muted-foreground">Members</div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Team Discovery */}
        <TeamDiscovery />
      </main>
      
      <Footer />
    </div>
  );
}
