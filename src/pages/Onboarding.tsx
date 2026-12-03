import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  User, MapPin, Briefcase, Code, Linkedin, Github, Twitter,
  ArrowRight, ArrowLeft, Check, CheckCircle2, X, GraduationCap, Building2, AtSign, Loader2, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { db, auth, functions } from '@/lib/firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import {
  AuthLayout,
  AuthMobileArt,
  AuthSceneArt,
  Avatar,
  Field,
  MonoLabel,
  PillButton,
  Shimmer,
  SiteInput,
  SiteTextarea,
  fieldDescribedBy,
  type AuthPanelProps,
  type SceneKey,
} from '@/components/site';

// Pill toggle: 40px tall, ink fill when selected, card with hairline otherwise.
const pillToggleClass =
  'inline-flex h-10 max-w-full items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150';
const pillToggleOn = 'border-site-ink bg-site-ink text-site-canvas';
const pillToggleOff = 'border-site-hairline bg-site-card text-site-ink hover:border-site-ink/30';

// Drawn box for the two "current" checkboxes; the real input sits next to it, visually hidden.
const checkBoxClass =
  'flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-site-ink/40 bg-site-card text-site-canvas transition-colors duration-150 ' +
  'peer-checked:border-site-ink peer-checked:bg-site-ink [&_svg]:size-3.5 [&_svg]:opacity-0 peer-checked:[&_svg]:opacity-100 ' +
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-ink';

const iconButtonClass =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-150';

/** "2023-02" (the stored value of a month input) shown as "Feb 2023". Display only; the stored value is unchanged. */
const formatMonth = (value: string, locale: string) => {
  const match = /^(\d{4})-(\d{2})$/.exec(value || '');
  if (!match) return value;
  try {
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(new Date(Number(match[1]), Number(match[2]) - 1, 1));
  } catch {
    return value;
  }
};

// One brand scene per step (username, basics, about, skills, experience, education, links); each step shows its own
// scene first, with the next two behind it.
const STEP_SCENES: SceneKey[] = ['mobileMoney', 'logistics', 'education', 'energy', 'farming', 'water', 'health'];
const scenesForStep = (step: number): [SceneKey, SceneKey, SceneKey] => [
  STEP_SCENES[(step + 1) % STEP_SCENES.length],
  STEP_SCENES[(step + 2) % STEP_SCENES.length],
  STEP_SCENES[step % STEP_SCENES.length],
];

/** Empty line in the profile preview, standing in for a value not filled in yet. */
const PreviewBlank = ({ className }: { className?: string }) => (
  <span className={cn('block h-2.5 rounded-full bg-site-sunken', className)} />
);

type StepErrors = Partial<Record<'username' | 'title' | 'location' | 'about' | 'fieldType' | 'skillInput', string>>;

const Onboarding = () => {
  const { t, language } = useI18n();
  const { user: authUser, refreshUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const navigate = useNavigate();

  // Username validation states
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [usernameError, setUsernameError] = useState('');
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);

  // Messages shown under the fields after a failed Continue, and under the form after a failed save.
  const [stepErrors, setStepErrors] = useState<StepErrors>({});
  const [saveError, setSaveError] = useState('');
  const savingRef = useRef(false);
  const stepChangedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  // The language menu is on this page; a new `t` must not reload the profile over what was typed.
  const tRef = useRef(t);
  tRef.current = t;

  const [formData, setFormData] = useState({
    // Step 0: Username
    username: '',
    
    // Step 1: Basic Info
    title: '',
    location: '',
    phone: '',
    
    // Step 2: About You
    about: '',
    fieldType: '',
    
    // Step 3: Skills
    skills: [] as string[],
    skillInput: '',
    
    // Step 4: Experience (Optional)
    experience: [] as Array<{
      role: string;
      company: string;
      startDate: string;
      endDate: string;
      current: boolean;
      description: string;
    }>,
    experienceForm: {
      role: '',
      company: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    },
    
    // Step 5: Education (Optional)
    education: [] as Array<{
      degree: string;
      institution: string;
      field: string;
      startDate: string;
      endDate: string;
      current: boolean;
    }>,
    educationForm: {
      degree: '',
      institution: '',
      field: '',
      startDate: '',
      endDate: '',
      current: false,
    },
    
    // Step 6: Social Links
    social: {
      linkedin: '',
      github: '',
      twitter: '',
    },
  });

  const steps = [
    { id: 0, titleKey: 'common.onboarding.username', subtitleKey: 'common.onboarding.chooseUsername', icon: AtSign },
    { id: 1, titleKey: 'common.onboarding.basicInfo', subtitleKey: 'common.onboarding.tellUsAboutYou', icon: User },
    { id: 2, titleKey: 'common.onboarding.aboutYou', subtitleKey: 'common.onboarding.whatDoYouDo', icon: Briefcase },
    { id: 3, titleKey: 'common.onboarding.yourSkills', subtitleKey: 'common.onboarding.whatAreYouGoodAt', icon: Code },
    { id: 4, titleKey: 'common.onboarding.experience', subtitleKey: 'common.onboarding.workHistoryOptional', icon: Building2 },
    { id: 5, titleKey: 'common.onboarding.education', subtitleKey: 'common.onboarding.academicBackgroundOptional', icon: GraduationCap },
    { id: 6, titleKey: 'common.onboarding.connect', subtitleKey: 'common.onboarding.linkProfiles', icon: Linkedin },
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  // Load existing profile data on mount
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setIsLoadingProfile(false);
          return;
        }

        const profileRef = doc(db, 'profiles', user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          const data = profileSnap.data();
          setFormData(prev => ({
            ...prev,
            username: data.username || '',
            title: data.title || '',
            location: data.location || '',
            phone: authUser?.phone || '',
            about: data.about || '',
            fieldType: data.fieldType || '',
            skills: data.skills || [],
            experience: data.experience || [],
            education: data.education || [],
            social: {
              linkedin: data.social?.linkedin || '',
              github: data.social?.github || '',
              twitter: data.social?.twitter || '',
            },
          }));
          
          // If username exists, mark as available
          if (data.username) {
            setUsernameStatus('available');
          }
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
        toast.error(tRef.current('common.onboarding.failedToLoadProfile', 'Failed to load existing profile data'));
      } finally {
        setIsLoadingProfile(false);
      }
    };

    loadProfileData();
    // Runs once: reloading on a language change would overwrite the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a step change, start the next Tab at the top of the new step and bring it into view.
  useEffect(() => {
    if (!stepChangedRef.current) return;
    const form = formRef.current;
    form?.focus({ preventScroll: true });
    if (form && form.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
  }, [currentStep]);

  // Username validation with debouncing
  useEffect(() => {
    const checkUsernameAvailability = async () => {
      if (!formData.username || formData.username.length < 3) {
        setUsernameStatus('idle');
        setUsernameError('');
        return;
      }

      setUsernameStatus('checking');
      setUsernameError('');

      try {
        const checkUsernameFunction = httpsCallable(functions, 'checkUsername');
        const result = await checkUsernameFunction({ username: formData.username });
        const data = result.data as { success: boolean; available: boolean; error?: string };

        if (data.success && data.available) {
          setUsernameStatus('available');
          setUsernameError('');
        } else if (data.error) {
          setUsernameStatus('invalid');
          setUsernameError(data.error);
        } else {
          setUsernameStatus('taken');
          setUsernameError(t('common.onboarding.usernameTaken', 'Username is already taken'));
        }
      } catch (error) {
        console.error('Error checking username:', error);
        setUsernameStatus('invalid');
        setUsernameError(t('common.onboarding.usernameCheckFailed', 'Failed to check username availability'));
      }
    };

    const debounce = setTimeout(checkUsernameAvailability, 500);
    return () => clearTimeout(debounce);
  }, [formData.username]);

  // Fetch username suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const profileRef = doc(db, 'profiles', user.uid);
        const profileSnap = await getDoc(profileRef);
        
        if (profileSnap.exists()) {
          const data = profileSnap.data();
          const firstName = data.firstName || '';
          const lastName = data.lastName || '';

          if (firstName || lastName) {
            const suggestFunction = httpsCallable(functions, 'suggestUsernames');
            const result = await suggestFunction({ firstName, lastName });
            const suggestionData = result.data as { success: boolean; suggestions: string[] };
            
            if (suggestionData.success) {
              setUsernameSuggestions(suggestionData.suggestions);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching username suggestions:', error);
      }
    };

    if (currentStep === 0 && usernameSuggestions.length === 0) {
      fetchSuggestions();
    }
  }, [currentStep, usernameSuggestions.length]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('social.')) {
      const socialField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        social: { ...prev.social, [socialField]: value }
      }));
    } else if (name.startsWith('experienceForm.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        experienceForm: { ...prev.experienceForm, [field]: value }
      }));
    } else if (name.startsWith('educationForm.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        educationForm: { ...prev.educationForm, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    setStepErrors(prev => (name in prev ? { ...prev, [name]: undefined } : prev));
  };

  const focusField = (selector: string) => {
    requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus());
  };

  const handleAddSkill = () => {
    if (formData.skillInput.trim() && formData.skills.length < 10) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, prev.skillInput.trim()],
        skillInput: ''
      }));
      setStepErrors(prev => ({ ...prev, skillInput: undefined }));
    }
  };

  const handleRemoveSkill = (index: number) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const handleAddExperience = () => {
    const { role, company, startDate } = formData.experienceForm;
    if (role.trim() && company.trim() && startDate) {
      setFormData(prev => ({
        ...prev,
        experience: [...prev.experience, { ...prev.experienceForm }],
        experienceForm: {
          role: '',
          company: '',
          startDate: '',
          endDate: '',
          current: false,
          description: '',
        }
      }));
    }
  };

  const handleRemoveExperience = (index: number) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const handleAddEducation = () => {
    const { degree, institution, startDate } = formData.educationForm;
    if (degree.trim() && institution.trim() && startDate) {
      setFormData(prev => ({
        ...prev,
        education: [...prev.education, { ...prev.educationForm }],
        educationForm: {
          degree: '',
          institution: '',
          field: '',
          startDate: '',
          endDate: '',
          current: false,
        }
      }));
    }
  };

  const handleRemoveEducation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  // Same rules and toasts as before; a failed step also shows the message under the field and focuses it.
  const failStep = (message: string, errors: StepErrors, selector: string): false => {
    toast.error(message);
    setStepErrors(errors);
    focusField(selector);
    return false;
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0: {
        // Username validation
        if (!formData.username) {
          const message = t('common.onboarding.pleaseChooseUsername', 'Please choose a username');
          return failStep(message, { username: message }, '#username');
        }
        if (usernameStatus === 'checking') {
          const message = t('common.onboarding.waitUsernameCheck', 'Please wait while we check username availability');
          return failStep(message, { username: message }, '#username');
        }
        if (usernameStatus !== 'available') {
          const message = t('common.onboarding.chooseValidUsername', 'Please choose a valid and available username');
          return failStep(message, { username: message }, '#username');
        }
        return true;
      }
      case 1:
        // Basic Info
        if (!formData.title || !formData.location) {
          return failStep(
            t('common.onboarding.fillTitleLocation', 'Please fill in your title and location'),
            {
              title: formData.title ? undefined : t('common.site.onboarding.titleRequired', 'Enter your title or role.'),
              location: formData.location ? undefined : t('common.site.onboarding.locationRequired', 'Enter your location.'),
            },
            formData.title ? '#location' : '#title',
          );
        }
        return true;
      case 2:
        // About You
        if (!formData.about || formData.about.length < 20) {
          const message = t('common.onboarding.aboutYourselfMin', 'Please tell us a bit about yourself (at least 20 characters)');
          return failStep(message, { about: message }, '#about');
        }
        if (!formData.fieldType) {
          const message = t('common.onboarding.pleaseSelectField', 'Please select your field');
          return failStep(message, { fieldType: message }, 'input[name="fieldType"]');
        }
        return true;
      case 3:
        // Skills
        if (formData.skills.length < 3) {
          const message = t('common.onboarding.addMinSkills', 'Please add at least 3 skills');
          return failStep(message, { skillInput: message }, '#skillInput');
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      stepChangedRef.current = true;
      setStepErrors({});
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    stepChangedRef.current = true;
    setStepErrors({});
    setSaveError('');
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleComplete = async () => {
    // A second press while the first save is still running does nothing.
    if (savingRef.current) return;
    savingRef.current = true;
    setSaveError('');
    setIsLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user found');

      // Reserve username first
      if (formData.username && usernameStatus === 'available') {
        const reserveUsernameFunction = httpsCallable(functions, 'reserveUsername');
        await reserveUsernameFunction({ username: formData.username });
      }

      const profileRef = doc(db, 'profiles', user.uid);
      await updateDoc(profileRef, {
        username: formData.username,
        title: formData.title,
        location: formData.location,
        about: formData.about,
        fieldType: formData.fieldType,
        skills: formData.skills,
        experience: formData.experience,
        education: formData.education,
        social: formData.social,
        updatedAt: new Date().toISOString(),
      });

      // Mark onboarding as complete
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        onboardingComplete: true,
        phone: formData.phone || '', // private: users/{uid} is readable only by its owner
        updated_at: new Date().toISOString(),
      });

      // Refresh user data in context to reflect onboarding status
      await refreshUser();

      toast.success(t('common.onboarding.welcomeSuccess', 'Welcome to GenLink! 🎉'));
      navigate('/dashboard', { replace: true });
    } catch (error: any) {
      console.error('Error completing onboarding:', error);
      if (error?.message?.includes('already-exists')) {
        const message = t('common.onboarding.usernameNoLongerAvailable', 'Username is no longer available. Please choose another one.');
        toast.error(message);
        stepChangedRef.current = true;
        setStepErrors({ username: message });
        setCurrentStep(0);
      } else {
        const message = t('common.onboarding.onboardingFailed', 'Failed to complete onboarding. Please try again.');
        toast.error(message);
        setSaveError(message);
      }
    } finally {
      savingRef.current = false;
      setIsLoading(false);
    }
  };

  // Enter in any field continues (or finishes on the last step), the same as pressing the pill.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (currentStep < steps.length - 1) handleNext();
    else handleComplete();
  };

  // On the two list steps, Enter in a text field adds the entry once its required fields are filled.
  const addOnEnter = (canAdd: boolean, add: () => void) => (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || target.tagName !== 'INPUT' || (target as HTMLInputElement).type === 'checkbox') return;
    if (!canAdd) return;
    e.preventDefault();
    add();
  };

  const fieldTypes = [
    {
      value: 'Software Development',
      label: t('common.onboarding.fieldTypeSoftwareDevelopment', 'Software Development'),
    },
    {
      value: 'Data Science',
      label: t('common.onboarding.fieldTypeDataScience', 'Data Science'),
    },
    {
      value: 'Design (UI/UX)',
      label: t('common.onboarding.fieldTypeDesignUiUx', 'Design (UI/UX)'),
    },
    {
      value: 'Product Management',
      label: t('common.onboarding.fieldTypeProductManagement', 'Product Management'),
    },
    {
      value: 'Business Development',
      label: t('common.onboarding.fieldTypeBusinessDevelopment', 'Business Development'),
    },
    {
      value: 'Marketing',
      label: t('common.onboarding.fieldTypeMarketing', 'Marketing'),
    },
    {
      value: 'Engineering',
      label: t('common.onboarding.fieldTypeEngineering', 'Engineering'),
    },
    {
      value: 'Research',
      label: t('common.onboarding.fieldTypeResearch', 'Research'),
    },
    {
      value: 'Other',
      label: t('common.onboarding.fieldTypeOther', 'Other'),
    },
  ];

  // Heading and one-line description for each step, in the same order as `steps`.
  const stepCopy = [
    {
      title: t('common.site.onboarding.usernameTitle', 'Pick your username.'),
      subtitle: t('common.site.onboarding.usernameSubtitle', 'Choose a unique name for your profile.'),
    },
    {
      title: t('common.site.onboarding.basicsTitle', 'The basics.'),
      subtitle: t('common.site.onboarding.basicsSubtitle', 'Your role and where you are based.'),
    },
    {
      title: t('common.site.onboarding.aboutTitle', 'About you.'),
      subtitle: t('common.site.onboarding.aboutSubtitle', 'A short intro and the field you work in.'),
    },
    {
      title: t('common.site.onboarding.skillsTitle', 'Your skills.'),
      subtitle: t('common.site.onboarding.skillsSubtitle', 'Add at least three, up to ten.'),
    },
    {
      title: t('common.site.onboarding.experienceTitle', 'Your experience.'),
      subtitle: t('common.site.onboarding.experienceSubtitle', 'Add past or current roles. This step is optional.'),
    },
    {
      title: t('common.site.onboarding.educationTitle', 'Your education.'),
      subtitle: t('common.site.onboarding.educationSubtitle', 'Add where you studied. This step is optional.'),
    },
    {
      title: t('common.site.onboarding.linksTitle', 'Your links.'),
      subtitle: t('common.site.onboarding.linksSubtitle', 'Link your other profiles. This step is optional.'),
    },
  ];

  const reduceMotion = useReducedMotion();
  const usernameInvalid = usernameStatus === 'taken' || usernameStatus === 'invalid';
  const usernameMessage = usernameError || stepErrors.username;
  const stepLabel = `${t('common.onboarding.stepOf')} ${currentStep + 1} ${t('common.onboarding.of')} ${steps.length}`;
  const canAddExperience =
    !!formData.experienceForm.role.trim() && !!formData.experienceForm.company.trim() && !!formData.experienceForm.startDate;
  const canAddEducation =
    !!formData.educationForm.degree.trim() && !!formData.educationForm.institution.trim() && !!formData.educationForm.startDate;

  // Right-hand panel: the step's scenes over a preview of the profile as it fills in. Display only.
  const fullName = [authUser?.firstName, authUser?.lastName].filter(Boolean).join(' ');
  const stepScenes = scenesForStep(currentStep);
  const previewSkills = formData.skills.slice(0, 6);
  const panel: AuthPanelProps = {
    gradient: 'blossom',
    art: <AuthSceneArt key={currentStep} scenes={stepScenes} />,
    eyebrow: t('common.site.onboarding.previewEyebrow', 'Profile preview'),
    children: (
      <div className="mt-4">
        <div className="flex items-center gap-3.5">
          <Avatar name={fullName || formData.username} size="lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            {fullName ? (
              <p className="truncate text-lg font-semibold leading-6 tracking-[-0.02em] text-site-ink">{fullName}</p>
            ) : (
              <PreviewBlank className="h-3.5 w-40" />
            )}
            {formData.username ? (
              <p className="truncate text-sm text-site-body">@{formData.username}</p>
            ) : (
              <PreviewBlank className="w-24" />
            )}
          </div>
        </div>
        <ul className="mt-5 space-y-2.5 border-t border-site-hairline pt-5 text-sm text-site-ink">
          <li className="flex items-center gap-2.5">
            <Briefcase className="size-4 shrink-0 text-site-body" />
            {formData.title ? <span className="truncate">{formData.title}</span> : <PreviewBlank className="w-36" />}
          </li>
          <li className="flex items-center gap-2.5">
            <MapPin className="size-4 shrink-0 text-site-body" />
            {formData.location ? <span className="truncate">{formData.location}</span> : <PreviewBlank className="w-28" />}
          </li>
        </ul>
        <MonoLabel as="p" className="mt-5">{t('common.site.onboarding.skillsCount', 'Your skills')}</MonoLabel>
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {previewSkills.length > 0
            ? previewSkills.map((skill, i) => (
                <li key={i} className="max-w-[12rem] truncate rounded-full border border-site-hairline px-3 py-1 text-[13px] text-site-ink">
                  {skill}
                </li>
              ))
            : ['w-14', 'w-20', 'w-16'].map((w) => (
                <li key={w} className={cn('h-[26px] rounded-full border border-dashed border-site-hairline', w)} />
              ))}
          {formData.skills.length > previewSkills.length && (
            <li className="rounded-full px-1.5 py-1 text-[13px] tabular-nums text-site-body">+{formData.skills.length - previewSkills.length}</li>
          )}
        </ul>
      </div>
    ),
  };

  // Show loading state while fetching profile
  if (isLoadingProfile) {
    return (
      <AuthLayout
        wide
        panel={panel}
        mobileArt={<AuthMobileArt scenes={stepScenes} />}
        title={t('common.site.onboarding.loadingTitle', 'One moment.')}
        subtitle={t('common.onboarding.loadingProfile', 'Loading your profile...')}
      >
        <div role="status" aria-busy="true">
          <span className="sr-only">{t('common.onboarding.loadingProfile', 'Loading your profile...')}</span>
          <Shimmer className="h-1 w-full rounded-full" />
          <div className="mt-8 space-y-5 lg:min-h-[22.5rem]">
            <div className="space-y-2">
              <Shimmer className="h-4 w-28" />
              <Shimmer className="h-11 w-full rounded-field" />
            </div>
            <div className="space-y-2">
              <Shimmer className="h-4 w-36" />
              <Shimmer className="h-11 w-full rounded-field" />
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-site-hairline pt-6">
            <Shimmer className="h-12 w-28 rounded-full" />
            <Shimmer className="h-12 w-36 rounded-full" />
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      wide
      panel={panel}
      mobileArt={<AuthMobileArt key={currentStep} scenes={stepScenes} />}
      eyebrow={<span className="tabular-nums">{stepLabel}</span>}
      title={stepCopy[currentStep].title}
      subtitle={stepCopy[currentStep].subtitle}
    >
      {/* Focus lands here after a step change; it is a waypoint, not a control, so it shows no ring. */}
      <form ref={formRef} noValidate onSubmit={handleSubmit} tabIndex={-1} style={{ outline: 'none' }}>
      {/* Announces the new step to screen readers when it changes. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {stepLabel}: {stepCopy[currentStep].title}
      </p>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label={t('common.site.onboarding.progressLabel', 'Profile setup progress')}
        aria-valuenow={currentStep + 1}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuetext={stepLabel}
        className="h-1 w-full overflow-hidden rounded-full bg-site-hairline"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-site-ink transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>

      {/* On desktop a short step keeps the same height, so the heading and the buttons do not jump between steps. */}
      <div className="mt-8 lg:min-h-[22.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.12, ease: 'easeOut' }}
          >
            {/* Step 0: Username */}
            {currentStep === 0 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Field
                    id="username"
                    label={t('common.site.onboarding.usernameLabel', 'Username')}
                    error={usernameMessage}
                  >
                    <div className="relative">
                      <SiteInput
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        placeholder={t('common.onboarding.usernamePlaceholder', 'your_username')}
                        icon={<AtSign />}
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        aria-required="true"
                        aria-invalid={usernameInvalid || !!stepErrors.username}
                        aria-describedby={usernameMessage ? 'username-rules username-error' : 'username-rules'}
                        className="pr-10"
                      />
                      {usernameStatus === 'checking' && (
                        <Loader2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-site-body" aria-hidden="true" />
                      )}
                      {usernameStatus === 'available' && (
                        <CheckCircle2 className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-site-success" aria-hidden="true" />
                      )}
                      {usernameInvalid && (
                        <X className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-site-danger" aria-hidden="true" />
                      )}
                    </div>
                  </Field>
                  <p role="status" className={cn('text-sm text-site-success', usernameStatus !== 'available' && 'sr-only')}>
                    {usernameStatus === 'checking' && t('common.site.onboarding.usernameChecking', 'Checking availability')}
                    {usernameStatus === 'available' && t('common.site.onboarding.usernameAvailable', 'That username is available.')}
                  </p>
                  <p id="username-rules" className="text-sm text-site-body">
                    {t('common.onboarding.usernameChars', '3-20 characters. Letters, numbers, underscores, and hyphens only.')}
                  </p>
                </div>

                {/* Username Suggestions */}
                {usernameSuggestions.length > 0 && (
                  <div role="group" aria-labelledby="username-suggestions-label" className="space-y-3">
                    <p id="username-suggestions-label" className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.suggestions', 'Suggestions')}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {usernameSuggestions.slice(0, 6).map((suggestion) => {
                        const selected = formData.username === suggestion;
                        return (
                          <button
                            key={suggestion}
                            type="button"
                            aria-pressed={selected}
                            className={cn(pillToggleClass, selected ? pillToggleOn : pillToggleOff)}
                            onClick={() => {
                              setFormData(prev => ({ ...prev, username: suggestion }));
                              setStepErrors(prev => ({ ...prev, username: undefined }));
                            }}
                          >
                            {selected && <Check className="-ml-1 mr-1.5 size-4 shrink-0" aria-hidden="true" />}
                            <span className="truncate">@{suggestion}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <Field id="title" label={t('common.site.onboarding.titleLabel', 'Title or role')} error={stepErrors.title}>
                  <SiteInput
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.titlePlaceholder', 'e.g., Full Stack Developer')}
                    autoComplete="organization-title"
                    aria-required="true"
                    aria-invalid={!!stepErrors.title}
                    aria-describedby={fieldDescribedBy('title', { error: stepErrors.title })}
                  />
                </Field>

                <Field id="location" label={t('common.site.onboarding.locationLabel', 'Location')} error={stepErrors.location}>
                  <SiteInput
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.locationPlaceholder', 'e.g., Kigali, Rwanda')}
                    icon={<MapPin />}
                    aria-required="true"
                    aria-invalid={!!stepErrors.location}
                    aria-describedby={fieldDescribedBy('location', { error: stepErrors.location })}
                  />
                </Field>

                <Field id="phone" label={t('common.site.onboarding.phoneLabel', 'Phone number (optional)')}>
                  <SiteInput
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.phonePlaceholder', '+250 XXX XXX XXX')}
                  />
                </Field>
              </div>
            )}

            {/* Step 2: About You */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <Field
                  id="about"
                  label={t('common.site.onboarding.aboutLabel', 'About you')}
                  aside={
                    <span className="tabular-nums text-site-body">
                      {formData.about.length}/300 {t('common.onboarding.charactersCount', 'characters')}
                    </span>
                  }
                  hint={t('common.site.onboarding.aboutHint', 'At least 20 characters.')}
                  error={stepErrors.about}
                >
                  <SiteTextarea
                    id="about"
                    name="about"
                    value={formData.about}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.aboutPlaceholder', "A brief description... e.g., I'm a developer passionate about building innovative solutions")}
                    maxLength={300}
                    aria-required="true"
                    aria-invalid={!!stepErrors.about}
                    aria-describedby={fieldDescribedBy('about', { error: stepErrors.about, hint: true })}
                  />
                </Field>

                <fieldset className="min-w-0" aria-describedby={stepErrors.fieldType ? 'fieldType-error' : undefined}>
                  <legend className="text-sm font-medium text-site-ink">
                    {t('common.site.onboarding.fieldLabel', 'Your field')}
                  </legend>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {fieldTypes.map(field => {
                      const selected = formData.fieldType === field.value;
                      return (
                        <label key={field.value} className="relative block cursor-pointer">
                          <input
                            type="radio"
                            name="fieldType"
                            value={field.value}
                            checked={selected}
                            onChange={handleInputChange}
                            className="peer sr-only"
                          />
                          <span
                            className={cn(
                              'flex min-h-11 items-center gap-3 rounded-field border bg-site-card px-3.5 py-2 text-[15px] text-site-ink transition-colors duration-150',
                              'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-ink',
                              selected ? 'border-site-ink ring-1 ring-site-ink' : 'border-site-hairline hover:border-site-ink/30',
                            )}
                          >
                            <span
                              className={cn(
                                'flex size-4 shrink-0 items-center justify-center rounded-full border',
                                selected ? 'border-site-ink' : 'border-site-ink/30',
                              )}
                              aria-hidden="true"
                            >
                              {selected && <span className="size-2 rounded-full bg-site-ink" />}
                            </span>
                            <span className="min-w-0 break-words">{field.label}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <p
                    id="fieldType-error"
                    role="alert"
                    className={cn('mt-2 flex items-start gap-1.5 text-sm text-site-danger', !stepErrors.fieldType && 'sr-only')}
                  >
                    {stepErrors.fieldType && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
                    <span>{stepErrors.fieldType}</span>
                  </p>
                </fieldset>
              </div>
            )}

            {/* Step 3: Skills */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <Field
                  id="skillInput"
                  label={t('common.site.onboarding.skillLabel', 'Add a skill')}
                  hint={
                    formData.skills.length >= 10
                      ? t('common.onboarding.maxSkillsReached', 'Maximum 10 skills')
                      : t('common.onboarding.pressEnterToAdd', 'Press Enter or click Add to add each skill')
                  }
                  error={stepErrors.skillInput}
                >
                  <div className="flex gap-2">
                    <SiteInput
                      id="skillInput"
                      name="skillInput"
                      value={formData.skillInput}
                      onChange={handleInputChange}
                      placeholder={t('common.onboarding.skillPlaceholder', 'e.g., React, Python, UI Design')}
                      aria-invalid={!!stepErrors.skillInput}
                      aria-describedby={fieldDescribedBy('skillInput', { error: stepErrors.skillInput, hint: true })}
                      className="min-w-0 flex-1"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                          // An empty field falls through to the form, so Enter continues once the skills are in.
                          if (!formData.skillInput.trim()) return;
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                    />
                    <PillButton
                      variant="outline"
                      onClick={handleAddSkill}
                      disabled={!formData.skillInput.trim() || formData.skills.length >= 10}
                      className="h-11 shrink-0"
                    >
                      {t('common.onboarding.add', 'Add')}
                    </PillButton>
                  </div>
                </Field>

                {formData.skills.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.skillsCount', 'Your skills')}{' '}
                      <span className="tabular-nums text-site-body">({formData.skills.length})</span>
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {formData.skills.map((skill, index) => (
                        <li
                          key={index}
                          className="inline-flex h-10 max-w-full items-center rounded-full bg-site-ink pl-4 text-sm font-medium text-site-canvas"
                        >
                          <span className="truncate">{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(index)}
                            className={cn(iconButtonClass, 'hover:bg-site-canvas/15')}
                            aria-label={`${t('common.onboarding.removeSkill', 'Remove skill')}: ${skill}`}
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Experience */}
            {currentStep === 4 && (
              <div className="space-y-5" onKeyDown={addOnEnter(canAddExperience, handleAddExperience)}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field id="experienceForm.role" label={t('common.site.onboarding.roleLabel', 'Role')}>
                    <SiteInput
                      id="experienceForm.role"
                      name="experienceForm.role"
                      value={formData.experienceForm.role}
                      onChange={handleInputChange}
                      placeholder={t('common.onboarding.rolePlaceholder', 'e.g., Software Engineer')}
                    />
                  </Field>

                  <Field id="experienceForm.company" label={t('common.onboarding.company', 'Company')}>
                    <SiteInput
                      id="experienceForm.company"
                      name="experienceForm.company"
                      value={formData.experienceForm.company}
                      onChange={handleInputChange}
                      placeholder={t('common.onboarding.companyPlaceholder', 'e.g., Tech Corp')}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field id="experienceForm.startDate" label={t('common.site.onboarding.startDate', 'Start date')}>
                    <SiteInput
                      id="experienceForm.startDate"
                      name="experienceForm.startDate"
                      type="month"
                      value={formData.experienceForm.startDate}
                      onChange={handleInputChange}
                    />
                  </Field>

                  <Field
                    id="experienceForm.endDate"
                    label={
                      <>
                        {t('common.site.onboarding.endDate', 'End date')}
                        {formData.experienceForm.current && ` (${t('common.site.onboarding.endDateCurrent', 'current')})`}
                      </>
                    }
                  >
                    <SiteInput
                      id="experienceForm.endDate"
                      name="experienceForm.endDate"
                      type="month"
                      value={formData.experienceForm.endDate}
                      onChange={handleInputChange}
                      disabled={formData.experienceForm.current}
                    />
                  </Field>
                </div>

                <label htmlFor="experienceForm.current" className="relative flex min-h-10 cursor-pointer items-center gap-3 text-[15px] text-site-ink">
                  <input
                    type="checkbox"
                    id="experienceForm.current"
                    checked={formData.experienceForm.current}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      experienceForm: {
                        ...prev.experienceForm,
                        current: e.target.checked,
                        endDate: e.target.checked ? '' : prev.experienceForm.endDate
                      }
                    }))}
                    className="peer sr-only"
                  />
                  <span aria-hidden="true" className={checkBoxClass}>
                    <Check strokeWidth={3} />
                  </span>
                  {t('common.onboarding.currentlyWorkHere', 'I currently work here')}
                </label>

                <Field id="experienceForm.description" label={t('common.site.onboarding.descriptionLabel', 'Description (optional)')}>
                  <SiteTextarea
                    id="experienceForm.description"
                    name="experienceForm.description"
                    value={formData.experienceForm.description}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.descriptionPlaceholder', 'Brief description of your role and achievements...')}
                    className="min-h-[88px]"
                    maxLength={200}
                  />
                </Field>

                <PillButton
                  variant="outline"
                  onClick={handleAddExperience}
                  disabled={!canAddExperience}
                  className="h-11 w-full"
                >
                  {t('common.site.onboarding.addExperience', 'Add experience')}
                </PillButton>

                {formData.experience.length > 0 && (
                  <div className="pt-1">
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.addedExperience', 'Added experience')}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {formData.experience.map((exp, index) => (
                        <li
                          key={index}
                          className="flex items-start justify-between gap-2 rounded-field border border-site-hairline bg-site-card py-3 pl-4 pr-2"
                        >
                          <div className="min-w-0 flex-1 break-words py-0.5">
                            <p className="text-[15px] font-medium text-site-ink">{exp.role}</p>
                            <p className="text-sm text-site-body">{exp.company}</p>
                            <p className="mt-1 text-sm tabular-nums text-site-body">
                              {formatMonth(exp.startDate, language)} – {exp.current ? t('common.onboarding.present', 'Present') : formatMonth(exp.endDate, language)}
                            </p>
                            {exp.description && (
                              <p className="mt-1 text-sm text-site-body">{exp.description}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveExperience(index)}
                            className={cn(iconButtonClass, 'text-site-body hover:bg-site-ink/[0.06] hover:text-site-ink')}
                            aria-label={t('common.onboarding.removeExperience', 'Remove experience')}
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Education */}
            {currentStep === 5 && (
              <div className="space-y-5" onKeyDown={addOnEnter(canAddEducation, handleAddEducation)}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field id="educationForm.degree" label={t('common.onboarding.degree', 'Degree')}>
                    <SiteInput
                      id="educationForm.degree"
                      name="educationForm.degree"
                      value={formData.educationForm.degree}
                      onChange={handleInputChange}
                      placeholder={t('common.onboarding.degreePlaceholder', 'e.g., Bachelor of Science')}
                    />
                  </Field>

                  <Field id="educationForm.field" label={t('common.site.onboarding.fieldOfStudyOptional', 'Field of study (optional)')}>
                    <SiteInput
                      id="educationForm.field"
                      name="educationForm.field"
                      value={formData.educationForm.field}
                      onChange={handleInputChange}
                      placeholder={t('common.onboarding.fieldPlaceholder', 'e.g., Computer Science')}
                    />
                  </Field>
                </div>

                <Field id="educationForm.institution" label={t('common.onboarding.institution', 'Institution')}>
                  <SiteInput
                    id="educationForm.institution"
                    name="educationForm.institution"
                    value={formData.educationForm.institution}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.institutionPlaceholder', 'e.g., University of Rwanda')}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field id="educationForm.startDate" label={t('common.site.onboarding.startDate', 'Start date')}>
                    <SiteInput
                      id="educationForm.startDate"
                      name="educationForm.startDate"
                      type="month"
                      value={formData.educationForm.startDate}
                      onChange={handleInputChange}
                    />
                  </Field>

                  <Field
                    id="educationForm.endDate"
                    label={
                      <>
                        {t('common.site.onboarding.endDate', 'End date')}
                        {formData.educationForm.current && ` (${t('common.site.onboarding.endDateCurrent', 'current')})`}
                      </>
                    }
                  >
                    <SiteInput
                      id="educationForm.endDate"
                      name="educationForm.endDate"
                      type="month"
                      value={formData.educationForm.endDate}
                      onChange={handleInputChange}
                      disabled={formData.educationForm.current}
                    />
                  </Field>
                </div>

                <label htmlFor="educationForm.current" className="relative flex min-h-10 cursor-pointer items-center gap-3 text-[15px] text-site-ink">
                  <input
                    type="checkbox"
                    id="educationForm.current"
                    checked={formData.educationForm.current}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      educationForm: {
                        ...prev.educationForm,
                        current: e.target.checked,
                        endDate: e.target.checked ? '' : prev.educationForm.endDate
                      }
                    }))}
                    className="peer sr-only"
                  />
                  <span aria-hidden="true" className={checkBoxClass}>
                    <Check strokeWidth={3} />
                  </span>
                  {t('common.onboarding.currentlyStudyHere', 'I currently study here')}
                </label>

                <PillButton
                  variant="outline"
                  onClick={handleAddEducation}
                  disabled={!canAddEducation}
                  className="h-11 w-full"
                >
                  {t('common.site.onboarding.addEducation', 'Add education')}
                </PillButton>

                {formData.education.length > 0 && (
                  <div className="pt-1">
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.addedEducation', 'Added education')}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {formData.education.map((edu, index) => (
                        <li
                          key={index}
                          className="flex items-start justify-between gap-2 rounded-field border border-site-hairline bg-site-card py-3 pl-4 pr-2"
                        >
                          <div className="min-w-0 flex-1 break-words py-0.5">
                            <p className="text-[15px] font-medium text-site-ink">{edu.degree}</p>
                            {edu.field && <p className="text-sm text-site-body">{edu.field}</p>}
                            <p className="text-sm text-site-body">{edu.institution}</p>
                            <p className="mt-1 text-sm tabular-nums text-site-body">
                              {formatMonth(edu.startDate, language)} – {edu.current ? t('common.onboarding.present', 'Present') : formatMonth(edu.endDate, language)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveEducation(index)}
                            className={cn(iconButtonClass, 'text-site-body hover:bg-site-ink/[0.06] hover:text-site-ink')}
                            aria-label={t('common.onboarding.removeEducation', 'Remove education')}
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Step 6: Social Links */}
            {currentStep === 6 && (
              <div className="space-y-5">
                <Field id="social.linkedin" label={t('common.site.onboarding.linkedinLabel', 'LinkedIn')}>
                  <SiteInput
                    id="social.linkedin"
                    name="social.linkedin"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={formData.social.linkedin}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.linkedinPlaceholder', 'https://linkedin.com/in/yourname')}
                    icon={<Linkedin />}
                  />
                </Field>

                <Field id="social.github" label={t('common.site.onboarding.githubLabel', 'GitHub')}>
                  <SiteInput
                    id="social.github"
                    name="social.github"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={formData.social.github}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.githubPlaceholder', 'https://github.com/yourname')}
                    icon={<Github />}
                  />
                </Field>

                <Field id="social.twitter" label={t('common.site.onboarding.twitterLabel', 'X (Twitter)')}>
                  <SiteInput
                    id="social.twitter"
                    name="social.twitter"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={formData.social.twitter}
                    onChange={handleInputChange}
                    placeholder={t('common.onboarding.twitterPlaceholder', 'https://twitter.com/yourname')}
                    icon={<Twitter />}
                  />
                </Field>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p
        role="alert"
        className={cn('mt-8 flex items-start gap-1.5 text-sm text-site-danger', !saveError && 'sr-only')}
      >
        {saveError && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
        <span>{saveError}</span>
      </p>

      {/* Navigation buttons */}
      <div className={cn('flex items-center justify-between gap-3 border-t border-site-hairline pt-6', saveError ? 'mt-4' : 'mt-8')}>
        <PillButton
          variant="outline"
          size="lg"
          onClick={handleBack}
          disabled={currentStep === 0 || isLoading}
        >
          <ArrowLeft aria-hidden="true" />
          {t('common.onboarding.back', 'Back')}
        </PillButton>

        {currentStep < steps.length - 1 ? (
          <PillButton type="submit" size="lg" disabled={isLoading}>
            {t('common.site.onboarding.continue', 'Continue')}
            <ArrowRight aria-hidden="true" />
          </PillButton>
        ) : (
          <PillButton type="submit" size="lg" loading={isLoading}>
            {t('common.site.onboarding.finish', 'Finish setup')}
          </PillButton>
        )}
      </div>
      </form>
    </AuthLayout>
  );
};

export default Onboarding;
