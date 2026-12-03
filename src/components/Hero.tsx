import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight, Code, Terminal, Zap } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { HeroBackground } from './ui/hero-background';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PublicStats } from '@/types/stats';
import { useI18n } from '@/contexts/I18nContext';
import { SHOW_LIVE_DATA } from '@/config/features';

const CountUpAnimation = ({ end, duration = 2, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = (timestamp - startTime) / (duration * 1000);

      if (progress < 1) {
        setCount(Math.floor(end * progress));
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, isInView]);

  return <span ref={ref}>{count}{suffix}</span>;
};

export const Hero = () => {
  const { t } = useI18n();
  const [publicStats, setPublicStats] = useState<PublicStats>({});
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicStats = async () => {
      try {
        const statsDocRef = doc(db, 'stats', 'public');
        const statsSnapshot = await getDoc(statsDocRef);
        
        if (statsSnapshot.exists()) {
          setPublicStats(statsSnapshot.data() as PublicStats);
        }
      } catch (err) {
        console.error('Error fetching public stats:', err);
      } finally {
        setStatsLoading(false);
      }
    };

    if (SHOW_LIVE_DATA) fetchPublicStats();
  }, []);

  // Get stat values with fallbacks
  const challengesCount = publicStats.challenges?.value ?? 0;
  const developersCount = publicStats.developers?.value ?? 0;
  const prizesCount = publicStats.prizes?.value ?? 0;

  // Format large numbers for display
  const formatDevelopers = (num: number) => {
    if (num >= 1000) return { value: Math.floor(num / 1000), suffix: 'K+' };
    return { value: num, suffix: '+' };
  };

  const formatPrizes = (num: number) => {
    if (num >= 1000000) return { value: Math.floor(num / 1000000), suffix: 'M+' };
    if (num >= 1000) return { value: Math.floor(num / 1000), suffix: 'K+' };
    return { value: num, suffix: '+' };
  };

  const devStats = formatDevelopers(developersCount);
  const prizeStats = formatPrizes(prizesCount);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background flex items-center justify-center">
      <HeroBackground />
      
      {/* Content */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pt-16 pointer-events-none">
        <div className="container mx-auto px-4 pointer-events-auto">
          <div className="max-w-5xl mx-auto text-center relative">
            {/* Text Backdrop for better readability against 3D background */}
            <div className="absolute -inset-x-16 -inset-y-16 -z-10 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, hsl(var(--background) / 0.8) 0%, hsl(var(--background) / 0.65) 45%, hsl(var(--background) / 0) 72%)' }} />
            
            <div
              className="space-y-12"
            >
              {/* Main Heading */}
              <h1
                className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-balance leading-[0.9] tracking-tight"
              >
                <span className="gradient-text">{t('common.marketing.heroTitleLine1', 'Build the')}</span>
                <br />
                <span className="gradient-text-primary dark:from-accent-400 dark:to-accent-300">{t('common.marketing.heroTitleLine2', 'future')}</span>
              </h1>

              {/* Subtitle */}
              <p
                className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed text-pretty"
              >
                {t('common.marketing.heroSubtitle', "Connect with the most innovative minds and tackle real-world challenges.")}
              </p>

              {/* CTA Buttons */}
              <div
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              >
                <Link to="/signup">
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 py-4 text-lg rounded-lg shadow-modern hover:shadow-lg transition-all duration-200"
                  >
                    {t('common.actions.getStarted', 'Get Started')}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/challenges">
                  <Button 
                    size="lg" 
                    variant="outline"
                    className="border-border hover:bg-accent/5 text-foreground font-medium px-8 py-4 text-lg rounded-lg transition-all duration-200"
                  >
                    <Code className="mr-2 h-5 w-5" />
                    {t('common.actions.viewChallenges', 'View Challenges')}
                  </Button>
                </Link>
              </div>

              {/* Stats (only with live data) */}
              {SHOW_LIVE_DATA && (
              <div
                className="flex flex-col sm:flex-row gap-8 justify-center items-center pt-12"
              >
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center gap-3 px-6 py-3 rounded-lg bg-card/50 border border-border/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-200"
                >
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Terminal className="w-5 h-5 text-accent dark:text-accent-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold text-foreground">
                      <CountUpAnimation end={challengesCount} duration={2} suffix="+" />
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">{t('common.challenges.title', 'Challenges')}</div>
                  </div>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center gap-3 px-6 py-3 rounded-lg bg-card/50 border border-border/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-200"
                >
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Code className="w-5 h-5 text-accent dark:text-accent-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold text-foreground">
                      <CountUpAnimation end={devStats.value} duration={2} suffix={devStats.suffix} />
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">{t('common.marketing.heroDevelopersLabel', 'Developers')}</div>
                  </div>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center gap-3 px-6 py-3 rounded-lg bg-card/50 border border-border/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-200"
                >
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Zap className="w-5 h-5 text-accent dark:text-accent-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-bold text-foreground">
                      $<CountUpAnimation end={prizeStats.value} duration={2} suffix={prizeStats.suffix} />
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">{t('common.challenges.rewards', 'Prizes')}</div>
                  </div>
                </motion.div>
              </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
