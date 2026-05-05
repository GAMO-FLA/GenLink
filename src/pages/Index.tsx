import React from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Partners } from '@/components/Partners';
import { Footer } from '@/components/Footer';
import { ArrowRight, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import FeaturedChallenges from '@/components/FeaturedChallenges';
import FeaturedProjects from '@/components/FeaturedProjects';
import { useI18n } from '@/contexts/I18nContext';

const Index = () => {
  const { t } = useI18n();

  const achievementLabels: Record<string, string> = {
    grandPrizeWinner: t('common.landing.grandPrizeWinner', 'Grand Prize Winner'),
    firstRunnerUp: t('common.landing.firstRunnerUp', 'First Runner-Up'),
    secondRunnerUp: t('common.landing.secondRunnerUp', 'Second Runner-Up'),
  };

  const winners = [
    {
      name: 'Team Innovate',
      project: 'Smart Waste Management System',
      challenge: 'Rwanda Tech Innovation Challenge',
      image: '/lovable-uploads/e2721391-268f-467e-a649-b1423b9e99d5.png',
      prize: '$25,000',
      achievementKey: 'grandPrizeWinner',
    },
    {
      name: 'Eco Warriors',
      project: 'Sustainable Energy Solutions',
      challenge: 'East African FinTech Hackathon',
      image: '/lovable-uploads/e2721391-268f-467e-a649-b1423b9e99d5.png',
      prize: '$30,000',
      achievementKey: 'firstRunnerUp',
    },
    {
      name: 'City Planners',
      project: 'Urban Mobility App',
      challenge: 'Smart Cities Innovation Challenge',
      image: '/lovable-uploads/e2721391-268f-467e-a649-b1423b9e99d5.png',
      prize: '$20,000',
      achievementKey: 'secondRunnerUp',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Partners />
      
      {/* Featured Hackathons Section */}
      <FeaturedChallenges />

      {/* Featured Projects Section */}
      <FeaturedProjects />

      {/* Recent Winners Section */}
      <section className="relative py-24 bg-background overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-tech-grid opacity-[0.01]" />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium">
              <Trophy className="w-4 h-4" />
              {t('common.landing.winnersTitle', 'Recent Winners')}
            </div>
            <p className="text-lg text-muted-foreground">
              {t('common.landing.winnersSubtitle', 'Innovators building solutions that shape the future')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {winners.map((winner) => (
              <div
                key={winner.name}
                className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-6 text-center hover:border-accent/30 hover:shadow-lg transition-all duration-200"
              >
                <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 overflow-hidden">
                  <img src={winner.image} alt={winner.name} className="w-full h-full object-cover" />
                </div>
                <div className="text-xs font-medium text-accent uppercase tracking-wider mb-1">
                  {achievementLabels[winner.achievementKey]}
                </div>
                <h3 className="font-semibold text-foreground mb-1">{winner.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{winner.project}</p>
                <p className="text-xs text-muted-foreground/80">{winner.challenge}</p>
                <p className="text-sm font-medium text-accent mt-2">{winner.prize}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="relative py-24 bg-background overflow-hidden">
        {/* Minimal Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-tech-grid opacity-[0.01]" />
          <div 
            className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div
            className="max-w-4xl mx-auto text-center"
          >
            <div
            >
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium mb-8">
                {t('common.home.ctaBadge', 'Join the Innovation Revolution')}
              </span>
            </div>
            
            <h2 
              className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-balance"
            >
              <span className="gradient-text">{t('common.home.ctaTitleLine1', 'Transform Ideas Into')}</span>
              <br />
              <span className="gradient-text-primary">{t('common.home.ctaTitleLine2', 'Reality')}</span>
            </h2>
            
            <p 
              className="text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed max-w-3xl mx-auto text-pretty"
            >
              {t('common.home.ctaSubtitle', 'Connect with visionary minds, access cutting-edge resources, and build solutions that shape the future of technology across Africa and beyond.')}
            </p>
            
            <div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/signup">
                <div>
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-lg px-8 py-4 rounded-lg shadow-modern hover:shadow-lg transition-all duration-200"
                  >
                    {t('common.actions.startBuildingToday', 'Start Building Today')}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
