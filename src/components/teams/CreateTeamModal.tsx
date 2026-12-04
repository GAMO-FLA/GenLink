import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { X, Plus, Users, Globe, Lock, Settings, Search, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Trophy, Info, Check } from 'lucide-react';
import { CreateTeamData, Team } from '@/types/team';
import { Challenge } from '@/types/user';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { useI18n } from '@/contexts/I18nContext';
import { formatCurrency } from '@/lib/currency';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface CreateTeamModalProps {
  onClose: () => void;
  onSubmit: (teamData: CreateTeamData) => void;
}

type Step = 1 | 2 | 3 | 4;

interface PublicProfile {
  id: string;
  name: string;
  handle: string; // @username or title (emails are private)
  photo?: string;
}

export default function CreateTeamModal({ onClose, onSubmit }: CreateTeamModalProps) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [teamData, setTeamData] = useState<CreateTeamData>({
    name: '',
    description: '',
    challengeId: '',
    challengeTitle: '',
    maxMembers: 5,
    visibility: 'public',
    initialMembers: [],
    tags: []
  });

  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Challenge selection
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loadingChallenges, setLoadingChallenges] = useState(false);
  const [challengeSearchOpen, setChallengeSearchOpen] = useState(false);
  
  // People search
  const [publicProfiles, setPublicProfiles] = useState<PublicProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [peopleSearchOpen, setPeopleSearchOpen] = useState(false);
  const [profileSearch, setProfileSearch] = useState('');
  const [selectedProfiles, setSelectedProfiles] = useState<PublicProfile[]>([]);

  const commonTags = [
    'Startup', 'Enterprise', 'Open Source', 'Fintech', 'Healthcare', 'Education',
    'E-commerce', 'Gaming', 'Social Media', 'IoT', 'AR/VR', 'Cloud', 'Mobile',
    'Web', 'Desktop', 'API', 'Microservices', 'Agile', 'Remote', 'Local'
  ];

  const stepTitles = [
    { number: 1, titleKey: 'step1Title' as const, descKey: 'step1Desc' as const, icon: Trophy },
    { number: 2, titleKey: 'step2Title' as const, descKey: 'step2Desc' as const, icon: Users },
    { number: 3, titleKey: 'step3Title' as const, descKey: 'step3Desc' as const, icon: Users },
    { number: 4, titleKey: 'step4Title' as const, descKey: 'step4Desc' as const, icon: Settings },
  ];
  const getStepTitle = (key: string) => t(`common.teams.createTeamModal.${key}`, key);
  const getStepDesc = (key: string) => t(`common.teams.createTeamModal.${key}`, key);

  // Fetch user's challenges
  useEffect(() => {
    const fetchChallenges = async () => {
      if (!user?.uid) return;
      
      setLoadingChallenges(true);
      try {
        // Get challenges the user has joined
        const userChallengesRef = collection(db, 'users', user.uid, 'challenges');
        const userChallengesSnap = await getDocs(userChallengesRef);
        
        const challengesData: Challenge[] = [];
        
        for (const challengeDoc of userChallengesSnap.docs) {
          const challengeId = challengeDoc.id;
          const challengeRef = doc(db, 'challenges', challengeId);
          const challengeSnap = await getDoc(challengeRef);
          
          if (challengeSnap.exists()) {
            const data = challengeSnap.data();
            if (data.status === 'completed' || data.status === 'archived') continue;
            challengesData.push({
              id: challengeSnap.id,
              title: data.title || 'Unnamed Challenge',
              description: data.description || '',
              organization: data.companyInfo?.name || 'Unknown',
              participants: data.participants || 0,
              status: data.status || 'active',
              submissions: data.submissions || 0,
              progress: 0,
              daysLeft: 0,
              prize: data.total_prize ? formatCurrency(data.total_prize, data.currency) : 'No prize',
              deadline: data.deadline || '',
              categories: data.categories || [],
              createdAt: data.createdAt || '',
              updatedAt: data.updatedAt || '',
              allowTeams: data.allowTeams !== false,
              maxTeamSize: data.maxTeamSize || 5
            });
          }
        }
        
        setChallenges(challengesData);
      } catch (error) {
        console.error('Error fetching challenges:', error);
      } finally {
        setLoadingChallenges(false);
      }
    };

    fetchChallenges();
  }, [user]);

  // Fetch public profiles for people search
  useEffect(() => {
    const fetchPublicProfiles = async () => {
      setLoadingProfiles(true);
      try {
        const profilesQuery = query(
          collection(db, 'profiles'),
          where('userId', '!=', user?.uid || '')
        );
        
        const profilesSnap = await getDocs(profilesQuery);
        const profiles: PublicProfile[] = [];
        
        profilesSnap.forEach((doc) => {
          const data = doc.data();
          profiles.push({
            id: doc.id,
            name: data.name || data.displayName || 'Unknown',
            handle: data.username ? `@${data.username}` : (data.title || ''), // public label; emails are private
            photo: data.photo || '/placeholder user.svg'
          });
        });
        
        setPublicProfiles(profiles);
      } catch (error) {
        console.error('Error fetching public profiles:', error);
      } finally {
        setLoadingProfiles(false);
      }
    };

    if (user?.uid) {
      fetchPublicProfiles();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!teamData.name.trim() || !teamData.description.trim() || !teamData.challengeId) {
      return;
    }

    // Prevent double submission
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(teamData);
      onClose(); // Close modal after successful creation
    } catch (error) {
      console.error('Error creating team:', error);
      setLoading(false); // Only reset loading on error, not success
    }
  };

  const handleChallengeSelect = (challengeId: string) => {
    const selectedChallenge = challenges.find(c => c.id === challengeId);
    if (selectedChallenge) {
      setTeamData(prev => ({
        ...prev,
        challengeId: selectedChallenge.id,
        challengeTitle: selectedChallenge.title,
        maxMembers: selectedChallenge.maxTeamSize || 5
      }));
    }
    setChallengeSearchOpen(false);
  };

  const handleAddPerson = (profile: PublicProfile) => {
    // Check if adding this person would exceed max team size (including the creator)
    if (selectedProfiles.length + 1 >= teamData.maxMembers) {
      setPeopleSearchOpen(false);
      return;
    }
    
    if (!selectedProfiles.find(p => p.id === profile.id)) {
      const updatedProfiles = [...selectedProfiles, profile];
      setSelectedProfiles(updatedProfiles);
      setTeamData(prev => ({
        ...prev,
        initialMembers: updatedProfiles.map(p => p.id)
      }));
    }
    setPeopleSearchOpen(false);
  };

  const handleRemovePerson = (profileId: string) => {
    const updatedProfiles = selectedProfiles.filter(p => p.id !== profileId);
    setSelectedProfiles(updatedProfiles);
    setTeamData(prev => ({
      ...prev,
      initialMembers: updatedProfiles.map(p => p.id)
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !teamData.tags.includes(newTag.trim())) {
      setTeamData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setTeamData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const filteredProfiles = publicProfiles.filter(profile => 
    profile.name.toLowerCase().includes(profileSearch.toLowerCase()) ||
    (profile.handle || '').toLowerCase().includes(profileSearch.toLowerCase())
  );

  // Validation functions
  const isStep1Valid = () => {
    return !!teamData.challengeId;
  };

  const isStep2Valid = () => {
    return teamData.name.trim().length >= 3 && 
           teamData.description.trim().length >= 10;
  };

  const isStep3Valid = () => {
    return true; // Optional step
  };

  const isStep4Valid = () => {
    return isStep1Valid() && isStep2Valid();
  };

  const canGoToNextStep = () => {
    switch (currentStep) {
      case 1:
        return isStep1Valid();
      case 2:
        return isStep2Valid();
      case 3:
        return isStep3Valid();
      case 4:
        return isStep4Valid();
      default:
        return false;
    }
  };

  const handleNextStep = () => {
    if (canGoToNextStep() && currentStep < 4) {
      setCurrentStep((currentStep + 1) as Step);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const getProgress = () => {
    return (currentStep / 4) * 100;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-slate-900 dark:text-white">
            <div className="p-2.5 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <Users className="h-6 w-6 text-primary" />
            </div>
            {t('common.teams.createTeamModal.title', 'Create New Team')}
          </DialogTitle>
          
          {/* Progress Bar */}
          <div className="space-y-3">
            <Progress value={getProgress()} className="h-2" />
            
            {/* Step Indicators */}
            <div className="flex items-center justify-between">
              {stepTitles.map((step, index) => {
                const isCompleted = currentStep > step.number;
                const isCurrent = currentStep === step.number;
                
                return (
                  <div key={step.number} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all duration-300",
                          isCompleted && "bg-primary border-primary text-white dark:text-black",
                          isCurrent && "bg-blue-100 dark:bg-blue-900/50 border-blue-500 dark:border-blue-400 text-blue-700 dark:text-blue-300",
                          !isCompleted && !isCurrent && "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <span className="text-sm font-semibold">{step.number}</span>
                        )}
                      </div>
                      <div className="mt-2 text-center px-1">
                        <p className={cn(
                          "text-xs font-medium transition-colors",
                          isCurrent && "text-blue-700 dark:text-blue-300 font-semibold",
                          isCompleted && "text-slate-900 dark:text-white",
                          !isCompleted && !isCurrent && "text-slate-500 dark:text-slate-400"
                        )}>
                          {getStepTitle(step.titleKey)}
                        </p>
                      </div>
                    </div>
                    
                    {index < stepTitles.length - 1 && (
                      <div className={cn(
                        "h-0.5 flex-1 mx-2 transition-colors",
                        isCompleted ? "bg-primary" : "bg-slate-200 dark:bg-slate-700"
                      )} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </DialogHeader>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto py-6 px-1">
          <div className="space-y-6">
            {/* Step Header */}
            <div className="text-center space-y-2 pb-4">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{getStepTitle(stepTitles[currentStep - 1].titleKey)}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {getStepDesc(stepTitles[currentStep - 1].descKey)}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STEP 1: Challenge Selection */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <Alert className="border-blue-200/50 bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-950/30 dark:to-blue-950/10 dark:border-blue-800/50 shadow-sm">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <AlertDescription className="text-blue-800 dark:text-blue-300">
                      {t('common.teams.createTeamModal.challengeHint', 'Selecting a challenge first helps us set the right team size and requirements for your team.')}
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <Label htmlFor="challenge" className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                      <Trophy className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                      {t('common.teams.createTeamModal.selectYourChallenge', 'Select Your Challenge')}
                    </Label>
                    
                    <Popover open={challengeSearchOpen} onOpenChange={setChallengeSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                          aria-expanded={challengeSearchOpen}
                          className={cn(
                            "w-full justify-between h-auto py-4 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800",
                            !teamData.challengeId && "text-slate-500 dark:text-slate-400",
                            teamData.challengeId && "border-primary text-slate-900 dark:text-white"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            {teamData.challengeId ? (
                              <CheckCircle2 className="h-5 w-5 text-green-500 dark:text-green-400" />
                            ) : (
                              <Trophy className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                            )}
                            <div className="text-left">
                              <div className="font-medium text-slate-900 dark:text-white">
                                {teamData.challengeId ? teamData.challengeTitle : t('common.teams.createTeamModal.selectChallengePlaceholder', 'Select a challenge...')}
                              </div>
                              {teamData.challengeId && (
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {t('common.teams.createTeamModal.maxMembers', 'Max {{count}} members').replace('{{count}}', String(teamData.maxMembers))}
                                </div>
                              )}
                            </div>
                          </div>
                          <Search className="ml-2 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[600px] p-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" align="start">
                        <Command className="bg-transparent">
                          <CommandInput placeholder={t('common.teams.createTeamModal.searchChallenges', 'Search challenges...')} className="text-slate-900 dark:text-white" />
                          <CommandList>
                            <CommandEmpty className="text-slate-500 dark:text-slate-400">
                              {loadingChallenges ? t('common.teams.createTeamModal.loadingChallenges', 'Loading challenges...') : t('common.teams.createTeamModal.noChallengesFound', 'No challenges found.')}
                            </CommandEmpty>
                            <CommandGroup>
                              {challenges.map((challenge) => (
                                <CommandItem
                                  key={challenge.id}
                                  value={challenge.id}
                                  onSelect={() => handleChallengeSelect(challenge.id)}
                                  className="py-3 text-slate-900 dark:text-white aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                                >
                                  <div className="flex items-start gap-3 w-full">
                                    <Trophy className="h-5 w-5 mt-0.5 text-slate-500 dark:text-slate-400" />
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium truncate text-slate-900 dark:text-white">{challenge.title}</div>
                                      <div className="text-sm text-slate-500 dark:text-slate-400">
                                        {challenge.organization} • {t('common.teams.createTeamModal.maxMembers', 'Max {{count}} members').replace('{{count}}', String(challenge.maxTeamSize))}
                                      </div>
                                    </div>
                                    {teamData.challengeId === challenge.id && (
                                      <CheckCircle2 className="h-5 w-5 text-primary" />
                                    )}
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>

                    {!teamData.challengeId && (
                      <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-slate-500 dark:text-slate-400" />
                        <p>{t('common.teams.createTeamModal.chooseChallengeNote', 'Choose the challenge your team will compete in. This determines team size limits and requirements.')}</p>
                      </div>
                    )}

                    {teamData.challengeId && (
                      <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400 p-4 bg-gradient-to-br from-green-50 to-green-50/50 dark:from-green-950/30 dark:to-green-950/10 rounded-lg border border-green-200/50 dark:border-green-800/50 shadow-sm">
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                        <div>
                          <div className="font-medium">{t('common.teams.createTeamModal.challengeSelected', 'Challenge selected!')}</div>
                          <div className="text-xs opacity-80 mt-0.5">
                            {t('common.teams.createTeamModal.teamCanHaveUpTo', 'Your team can have up to {{count}} members').replace('{{count}}', String(teamData.maxMembers))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: Team Details */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                        {t('common.teams.createTeamModal.teamName', 'Team Name')}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={teamData.name}
                        onChange={(e) => setTeamData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder={t('common.teams.createTeamModal.teamNamePlaceholder', 'Enter a memorable team name')}
                        className={cn(
                          "h-12 text-base bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500",
                          teamData.name.trim().length >= 3 && "border-green-500 dark:border-green-500"
                        )}
                      />
                      <div className="flex items-center justify-between text-xs">
                        {teamData.name.trim().length > 0 && teamData.name.trim().length < 3 ? (
                          <span className="text-destructive flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {t('common.teams.createTeamModal.atLeast3Chars', 'At least 3 characters required')}
                          </span>
                        ) : teamData.name.trim().length >= 3 ? (
                          <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {t('common.teams.createTeamModal.lookingGood', 'Looking good!')}
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">{t('common.teams.createTeamModal.min3Chars', 'Minimum 3 characters')}</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description" className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                        {t('common.teams.createTeamModal.description', 'Description')}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="description"
                        value={teamData.description}
                        onChange={(e) => setTeamData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder={t('common.teams.createTeamModal.descriptionPlaceholder', "Describe your team's goals, focus areas, and what makes your team unique...")}
                        rows={4}
                        className={cn(
                          "text-base resize-none bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500",
                          teamData.description.trim().length >= 10 && "border-green-500 dark:border-green-500"
                        )}
                      />
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          {teamData.description.trim().length > 0 && teamData.description.trim().length < 10 ? (
                            <span className="text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {t('common.teams.createTeamModal.atLeast10Chars', 'At least 10 characters required')}
                            </span>
                          ) : teamData.description.trim().length >= 10 ? (
                            <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              {t('common.teams.createTeamModal.greatDescription', 'Great description!')}
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400">{t('common.teams.createTeamModal.min10Chars', 'Minimum 10 characters')}</span>
                          )}
                        </div>
                        <span className={cn(
                          "text-slate-500 dark:text-slate-400",
                          teamData.description.length > 500 && "text-destructive"
                        )}>
                          {t('common.teams.createTeamModal.charsCount', '{{current}} / 500').replace('{{current}}', String(teamData.description.length))}
                        </span>
                      </div>
                    </div>

                    {/* Tags Section */}
                    <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <Label className="text-base font-semibold text-slate-900 dark:text-white">{t('common.teams.createTeamModal.tagsOptional', 'Tags (Optional)')}</Label>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {t('common.teams.createTeamModal.tagsHint', 'Add tags to help others discover your team')}
                      </p>
                      
                      <div className="flex gap-2">
                        <Input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder={t('common.teams.createTeamModal.addTagPlaceholder', 'Add a tag')}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTag();
                            }
                          }}
                          className="flex-1 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                        <Button type="button" onClick={addTag} size="default" variant="outline" className="border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                          <Plus className="h-4 w-4 mr-2" />
                          {t('common.teams.createTeamModal.add', 'Add')}
                        </Button>
                      </div>

                      {teamData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                          {teamData.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="px-3 py-1 text-sm bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                              {tag}
                              <X 
                                className="h-3 w-3 ml-2 cursor-pointer hover:text-destructive transition-colors" 
                                onClick={() => removeTag(tag)}
                              />
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="space-y-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('common.teams.createTeamModal.popularTags', 'Popular tags:')}</p>
                        <div className="flex flex-wrap gap-2">
                          {commonTags.filter(tag => !teamData.tags.includes(tag)).slice(0, 10).map(tag => (
                            <Badge 
                              key={tag} 
                              variant="outline" 
                              className="cursor-pointer border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                              onClick={() => {
                                if (!teamData.tags.includes(tag)) {
                                  setTeamData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
                                }
                              }}
                            >
                              <Plus className="h-3 w-3 mr-1 text-slate-500 dark:text-slate-400" />
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Invite Members */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <Alert className="border-blue-200/50 bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-950/30 dark:to-blue-950/10 dark:border-blue-800/50 shadow-sm">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <AlertDescription className="text-blue-800 dark:text-blue-300">
                      {t('common.teams.createTeamModal.inviteStepHint', 'This step is optional. You can invite members now or add them later after creating the team.')}
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2">
                      <Label className="text-base font-semibold text-slate-900 dark:text-white">{t('common.teams.createTeamModal.teamMembers', 'Team Members')}</Label>
                      {teamData.challengeId && (
                        <Badge variant="outline" className="text-sm border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300">
                          {t('common.teams.createTeamModal.membersCount', '{{current}} / {{max}} members')
                            .replace('{{current}}', String(selectedProfiles.length + 1))
                            .replace('{{max}}', String(teamData.maxMembers))}
                        </Badge>
                      )}
                    </div>

                    <Popover open={peopleSearchOpen} onOpenChange={setPeopleSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-between h-auto py-4 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          disabled={!teamData.challengeId || selectedProfiles.length + 1 >= teamData.maxMembers}
                        >
                          <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                            <span>
                              {selectedProfiles.length + 1 >= teamData.maxMembers 
                                ? t('common.teams.createTeamModal.teamAtMaxCapacity', 'Team is at maximum capacity') 
                                : t('common.teams.createTeamModal.searchAndInvite', 'Search and invite people...')}
                            </span>
                          </div>
                          <Search className="ml-2 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[600px] p-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700" align="start">
                        <Command className="bg-transparent">
                          <CommandInput 
                            placeholder={t('common.teams.createTeamModal.searchByNameOrEmail', 'Search by name or username...')} 
                            value={profileSearch}
                            onValueChange={setProfileSearch}
                            className="text-slate-900 dark:text-white"
                          />
                          <CommandList>
                            <CommandEmpty className="text-slate-500 dark:text-slate-400">
                              {loadingProfiles ? t('common.teams.createTeamModal.loadingProfiles', 'Loading profiles...') : t('common.teams.createTeamModal.noProfilesFound', 'No profiles found.')}
                            </CommandEmpty>
                            <CommandGroup>
                              {filteredProfiles.slice(0, 10).map((profile) => (
                                <CommandItem
                                  key={profile.id}
                                  value={profile.id}
                                  onSelect={() => handleAddPerson(profile)}
                                  disabled={selectedProfiles.some(p => p.id === profile.id)}
                                  className="py-3 text-slate-900 dark:text-white aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                                >
                                  <div className="flex items-center gap-3 w-full">
                                    <img 
                                      src={profile.photo} 
                                      alt={profile.name}
                                      className="w-10 h-10 rounded-full object-cover border-2 border-slate-200 dark:border-slate-600"
                                    />
                                    <div className="flex-1">
                                      <div className="font-medium text-slate-900 dark:text-white">{profile.name}</div>
                                      <div className="text-sm text-slate-500 dark:text-slate-400">{profile.handle}</div>
                                    </div>
                                    {selectedProfiles.some(p => p.id === profile.id) && (
                                      <Badge variant="secondary">{t('common.teams.createTeamModal.added', 'Added')}</Badge>
                                    )}
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>

                    {selectedProfiles.length > 0 ? (
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          {t('common.teams.createTeamModal.selectedMembers', 'Selected members ({{count}}):').replace('{{count}}', String(selectedProfiles.length))}
                        </p>
                        <div className="grid gap-2">
                          {selectedProfiles.map(profile => (
                            <div 
                              key={profile.id}
                              className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary/50 transition-colors"
                            >
                              <img 
                                src={profile.photo} 
                                alt={profile.name}
                                className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-slate-700"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="font-medium truncate text-slate-900 dark:text-white">{profile.name}</div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 truncate">{profile.handle}</div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemovePerson(profile.id)}
                                className="hover:bg-destructive/10 hover:text-destructive"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                          <Users className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                        </div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                          {t('common.teams.createTeamModal.noMembersInvitedYet', 'No members invited yet')}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500">
                          {t('common.teams.createTeamModal.searchAndAddHint', 'Search and add people to build your dream team')}
                        </p>
                      </div>
                    )}

                    {teamData.challengeId && selectedProfiles.length + 1 < teamData.maxMembers && (
                      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <Info className="h-4 w-4 flex-shrink-0 text-slate-400 dark:text-slate-500" />
                        <p>
                          {t('common.teams.createTeamModal.inviteMore', 'You can invite {{count}} more {{person}}')
                            .replace('{{count}}', String(teamData.maxMembers - selectedProfiles.length - 1))
                            .replace('{{person}}', teamData.maxMembers - selectedProfiles.length - 1 === 1 ? t('common.teams.createTeamModal.person', 'person') : t('common.teams.createTeamModal.people', 'people'))}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: Review & Settings */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  {/* Settings Section */}
                  <div className="space-y-4">
                    <Label className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                      <Settings className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                      {t('common.teams.createTeamModal.teamSettings', 'Team Settings')}
                    </Label>

                    <div className="space-y-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/50">
                      {/* Visibility */}
                      <div className="space-y-3">
                        <Label htmlFor="visibility" className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t('common.teams.createTeamModal.teamVisibility', 'Team Visibility')}</Label>
                        <Select 
                          value={teamData.visibility} 
                          onValueChange={(value: 'public' | 'invite-only') => setTeamData(prev => ({ ...prev, visibility: value }))}
                        >
                          <SelectTrigger className="w-full border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                            <SelectItem value="public" className="text-slate-900 dark:text-white focus:bg-slate-100 dark:focus:bg-slate-700">
                              <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <div className="text-left">
                                  <div className="font-medium text-slate-900 dark:text-white">{t('common.teams.createTeamModal.publicLabel', 'Public')}</div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400">{t('common.teams.createTeamModal.publicDesc', 'Anyone can discover and request to join')}</div>
                                </div>
                              </div>
                            </SelectItem>
                            <SelectItem value="invite-only" className="text-slate-900 dark:text-white focus:bg-slate-100 dark:focus:bg-slate-700">
                              <div className="flex items-center gap-2">
                                <Lock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <div className="text-left">
                                  <div className="font-medium text-slate-900 dark:text-white">{t('common.teams.createTeamModal.inviteOnlyLabel', 'Invite Only')}</div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400">{t('common.teams.createTeamModal.inviteOnlyDesc', 'Only invited members can join')}</div>
                                </div>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>


                    </div>
                  </div>

                  {/* Review Summary */}
                  <div className="space-y-4">
                    <Label className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                      <CheckCircle2 className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                      {t('common.teams.createTeamModal.reviewTeamDetails', 'Review Team Details')}
                    </Label>

                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <Trophy className="h-5 w-5 text-slate-400 dark:text-slate-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{t('common.teams.createTeamModal.challengeLabel', 'Challenge')}</p>
                            <p className="font-semibold text-slate-900 dark:text-white">{teamData.challengeTitle}</p>
                          </div>
                        </div>
                      </div>

                      <div className="h-px bg-slate-200 dark:bg-slate-700" />

                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <Users className="h-5 w-5 text-slate-400 dark:text-slate-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{t('common.teams.createTeamModal.teamNameLabel', 'Team Name')}</p>
                            <p className="font-semibold text-slate-900 dark:text-white">{teamData.name}</p>
                          </div>
                        </div>
                      </div>

                      <div className="h-px bg-slate-200 dark:bg-slate-700" />

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('common.teams.createTeamModal.descriptionLabel', 'Description')}</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{teamData.description}</p>
                      </div>

                      {teamData.tags.length > 0 && (
                        <>
                          <div className="h-px bg-slate-200 dark:bg-slate-700" />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('common.teams.createTeamModal.tagsLabel', 'Tags')}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {teamData.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-xs bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {selectedProfiles.length > 0 && (
                        <>
                          <div className="h-px bg-slate-200 dark:bg-slate-700" />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                              {t('common.teams.createTeamModal.initialMembers', 'Initial Members ({{count}})').replace('{{count}}', String(selectedProfiles.length + 1))}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {selectedProfiles.map(profile => (
                                <div key={profile.id} className="flex items-center gap-2 text-sm">
                                  <img 
                                    src={profile.photo} 
                                    alt={profile.name}
                                    className="w-6 h-6 rounded-full object-cover border border-slate-200 dark:border-slate-600"
                                  />
                                  <span className="text-sm text-slate-700 dark:text-slate-300">{profile.name}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      <div className="h-px bg-slate-200 dark:bg-slate-700" />

                      <div className="flex items-center gap-2">
                        {teamData.visibility === 'public' ? (
                          <Globe className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                        ) : (
                          <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                        )}
                        <span className="text-sm font-medium capitalize text-slate-700 dark:text-slate-300">{teamData.visibility === 'public' ? t('common.teams.createTeamModal.publicTeam', 'Public Team') : t('common.teams.createTeamModal.privateTeam', 'Private Team')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 px-6 pb-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <Button 
            type="button" 
            variant="outline" 
            onClick={currentStep === 1 ? onClose : handlePrevStep}
            className="gap-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {currentStep === 1 ? (
              <>
                <X className="h-4 w-4" />
                {t('common.teams.createTeamModal.cancel', 'Cancel')}
              </>
            ) : (
              <>
                <ArrowLeft className="h-4 w-4" />
                {t('common.teams.createTeamModal.previous', 'Previous')}
              </>
            )}
          </Button>

          <div className="flex items-center gap-2">
            {currentStep < 4 ? (
              <Button
                type="button"
                onClick={handleNextStep}
                disabled={!canGoToNextStep()}
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
              >
                {t('common.teams.createTeamModal.nextStep', 'Next Step')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button 
                type="submit"
                onClick={handleSubmit}
                disabled={loading || !isStep4Valid()}
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    {t('common.teams.createTeamModal.creating', 'Creating...')}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    {t('common.teams.createTeamModal.createTeam', 'Create Team')}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
