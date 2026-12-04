import { useState, useEffect, useRef } from 'react';
import { MapPin, Briefcase, Linkedin, Github, Twitter, Check, CheckCircle2, Plus, X, AtSign, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { db, auth, functions } from '@/lib/firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import {
  AuthDeckArt,
  AuthLayout,
  AuthMobileDeck,
  Avatar,
  Field,
  MonoLabel,
  PillButton,
  Shimmer,
  SiteInput,
  SiteTextarea,
  StepNav,
  StepProgress,
  StepTransition,
  fieldDescribedBy,
  useStepLabel,
  useStepParam,
  type AuthPanelProps,
  type SceneKey,
} from '@/components/site';

// Pill toggle: 44px tall on phones (40px from the small breakpoint), ink fill when selected, card with hairline otherwise.
const pillToggleClass =
  'inline-flex h-11 max-w-full items-center rounded-full border px-4 text-sm font-medium transition-colors duration-150 sm:h-10';
const pillToggleOn = 'border-site-ink bg-site-ink text-site-canvas';
const pillToggleOff = 'border-site-hairline bg-site-card text-site-ink hover:border-site-ink/30';

// Drawn box for the two "current" checkboxes; the real input sits next to it, visually hidden.
const checkBoxClass =
  'flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-site-ink/40 bg-site-card text-site-canvas transition-colors duration-150 ' +
  'peer-checked:border-site-ink peer-checked:bg-site-ink [&_svg]:size-3.5 [&_svg]:opacity-0 peer-checked:[&_svg]:opacity-100 ' +
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-ink';

const iconButtonClass =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 sm:size-10';

// The add form of the two list steps (experience, education), grouped in a card under the entries already added.
const addCardClass = 'space-y-5 rounded-card border border-site-hairline bg-site-sunken/50 p-4 sm:p-5';
// Start and end dates: stacked on phones, where a month field is too narrow for a full month name side by side.
const dateGridClass = 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4';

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

// The steps, in order. The current one is kept in the URL (?step=…) so the browser's back button goes to the step before.
const STEP_IDS = ['username', 'basics', 'about', 'skills', 'experience', 'education', 'links'] as const;

// One brand scene per step: the deck brings the next one to the front at each step, like sign-up's.
const STEP_SCENES: SceneKey[] = ['mobileMoney', 'logistics', 'education', 'energy', 'farming', 'water', 'health'];

/** Empty line in the profile preview, standing in for a value not filled in yet. */
const PreviewBlank = ({ className }: { className?: string }) => (
  <span className={cn('block h-2.5 rounded-full bg-site-sunken', className)} />
);

type StepErrors = Partial<Record<'username' | 'title' | 'location' | 'about' | 'fieldType' | 'skillInput', string>>;

const Onboarding = () => {
  const { t, language } = useI18n();
  const { user: authUser, refreshUser } = useAuth();
  const { step, index: currentStep, direction, goTo, goBack } = useStepParam(STEP_IDS, 'username');
  const stepCount = STEP_IDS.length;
  const isLastStep = currentStep === stepCount - 1;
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

  // After a step change, bring the top of the new step back into view (a long step on a phone leaves the page
  // scrolled down). The step's first field takes focus as it opens.
  const firstRenderRef = useRef(true);
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    const main = document.getElementById('main');
    if (main && main.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
  }, [currentStep]);

  // Opened on a later step (a reload, a shared link, the forward button) with an earlier required step not done:
  // go back to the first such step. Checked once the saved profile has loaded.
  const stepIncomplete = (index: number) => {
    switch (index) {
      case 0:
        return formData.username.length < 3 || usernameStatus === 'taken' || usernameStatus === 'invalid';
      case 1:
        return !formData.title || !formData.location;
      case 2:
        return !formData.about || formData.about.length < 20 || !formData.fieldType;
      case 3:
        return formData.skills.length < 3;
      default:
        return false;
    }
  };
  useEffect(() => {
    if (isLoadingProfile) return;
    const missing = STEP_IDS.slice(0, currentStep).findIndex((_, i) => stepIncomplete(i));
    if (missing >= 0) goTo(STEP_IDS[missing], { replace: true });
    // Only when the step changes or the profile arrives; the answers themselves are checked on Continue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, isLoadingProfile]);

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

  const canAddExperience =
    !!formData.experienceForm.role.trim() && !!formData.experienceForm.company.trim() && !!formData.experienceForm.startDate;
  const canAddEducation =
    !!formData.educationForm.degree.trim() && !!formData.educationForm.institution.trim() && !!formData.educationForm.startDate;
  // On the two optional list steps, Continue reads "Skip" while nothing has been added or typed.
  const experienceEmpty =
    formData.experience.length === 0 && !Object.values(formData.experienceForm).some((v) => typeof v === 'string' && v.trim());
  const educationEmpty =
    formData.education.length === 0 && !Object.values(formData.educationForm).some((v) => typeof v === 'string' && v.trim());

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
      // A role or school filled in but not added yet is kept rather than lost.
      if (step === 'experience' && canAddExperience) handleAddExperience();
      if (step === 'education' && canAddEducation) handleAddEducation();
      setStepErrors({});
      goTo(STEP_IDS[Math.min(currentStep + 1, stepCount - 1)]);
    }
  };

  const handleBack = () => {
    setStepErrors({});
    setSaveError('');
    goBack();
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
        setStepErrors({ username: message });
        goTo('username', { replace: true });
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
    if (!isLastStep) handleNext();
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

  const usernameInvalid = usernameStatus === 'taken' || usernameStatus === 'invalid';
  const usernameMessage = usernameError || stepErrors.username;
  const stepLabel = useStepLabel()(currentStep, stepCount);

  // Right-hand panel: the step's scenes over a preview of the profile as it fills in. Display only.
  const fullName = [authUser?.firstName, authUser?.lastName].filter(Boolean).join(' ');
  const previewSkills = formData.skills.slice(0, 6);
  const panel: AuthPanelProps = {
    gradient: 'blossom',
    art: <AuthDeckArt scenes={STEP_SCENES} active={currentStep} />,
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

  // Shared by the loading screen and the steps, so nothing moves when the profile arrives.
  const layout = {
    wide: true,
    panel,
    mobileArt: <AuthMobileDeck scenes={STEP_SCENES} active={currentStep} />,
    progress: (
      <StepProgress current={currentStep} total={stepCount} label={t('common.site.onboarding.progressLabel', 'Profile setup progress')} />
    ),
    stepKey: step,
    stepDirection: direction,
  };

  // Show loading state while fetching profile
  if (isLoadingProfile) {
    return (
      <AuthLayout
        {...layout}
        title={t('common.site.onboarding.loadingTitle', 'One moment.')}
        subtitle={t('common.onboarding.loadingProfile', 'Loading your profile...')}
      >
        <div role="status" aria-busy="true">
          <span className="sr-only">{t('common.onboarding.loadingProfile', 'Loading your profile...')}</span>
          <div className="space-y-5">
            <div className="space-y-2">
              <Shimmer className="h-4 w-28" />
              <Shimmer className="h-11 w-full rounded-field" />
            </div>
            <div className="space-y-2">
              <Shimmer className="h-4 w-36" />
              <Shimmer className="h-11 w-full rounded-field" />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3 sm:mt-8">
            <Shimmer className="h-12 flex-1 rounded-full" />
          </div>
        </div>
      </AuthLayout>
    );
  }

  // Continue reads "Skip" on an optional list step left empty, and "Finish setup" on the last step.
  const nextLabel = isLastStep
    ? t('common.site.onboarding.finish', 'Finish setup')
    : (step === 'experience' && experienceEmpty) || (step === 'education' && educationEmpty)
      ? t('common.site.onboarding.skip', 'Skip')
      : t('common.site.onboarding.continue', 'Continue');

  return (
    <AuthLayout {...layout} title={stepCopy[currentStep].title} subtitle={stepCopy[currentStep].subtitle}>
      <form noValidate onSubmit={handleSubmit}>
      {/* Announces the new step to screen readers when it changes. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {stepLabel}: {stepCopy[currentStep].title}
      </p>

        <StepTransition stepKey={step} direction={direction} autoFocus>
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
                  {/* Phones: chips that wrap, like the skills. From the small breakpoint: two columns of radio cards. */}
                  <div className="mt-2.5 flex flex-wrap gap-2 sm:grid sm:grid-cols-2">
                    {fieldTypes.map(field => {
                      const selected = formData.fieldType === field.value;
                      return (
                        <label key={field.value} className="relative block min-w-0 max-w-full cursor-pointer">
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
                              'flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-[15px] leading-5 transition-colors duration-150',
                              'sm:gap-3 sm:rounded-field sm:px-3.5',
                              'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-site-ink',
                              selected
                                ? 'border-site-ink bg-site-ink text-site-canvas sm:bg-site-card sm:text-site-ink sm:ring-1 sm:ring-site-ink'
                                : 'border-site-hairline bg-site-card text-site-ink hover:border-site-ink/30',
                            )}
                          >
                            {/* Radio dot on cards; on chips a check shows on the selected one. */}
                            <span
                              className={cn(
                                'hidden size-4 shrink-0 items-center justify-center rounded-full border sm:flex',
                                selected ? 'border-site-ink' : 'border-site-ink/30',
                              )}
                              aria-hidden="true"
                            >
                              {selected && <span className="size-2 rounded-full bg-site-ink" />}
                            </span>
                            {selected && <Check className="-ml-1 size-4 shrink-0 sm:hidden" strokeWidth={2.5} aria-hidden="true" />}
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
                      onClick={() => {
                        handleAddSkill();
                        // Back to the field for the next skill, so a phone keeps its keyboard open.
                        focusField('#skillInput');
                      }}
                      disabled={!formData.skillInput.trim() || formData.skills.length >= 10}
                      className="h-11 shrink-0 pl-4 pr-5"
                    >
                      <Plus aria-hidden="true" />
                      {t('common.onboarding.add', 'Add')}
                    </PillButton>
                  </div>
                </Field>

                {formData.skills.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.skillsCount', 'Your skills')}{' '}
                      <span className="tabular-nums text-site-body">{formData.skills.length}/10</span>
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {formData.skills.map((skill, index) => (
                        <li
                          key={index}
                          className="inline-flex h-11 max-w-full items-center rounded-full bg-site-ink pl-4 text-sm font-medium text-site-canvas sm:h-10"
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
                {formData.experience.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.addedExperience', 'Added experience')}
                    </p>
                    <ul className="mt-2.5 space-y-2">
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
                <div className={addCardClass}>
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

                  <div className={dateGridClass}>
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

                  <label htmlFor="experienceForm.current" className="relative flex min-h-11 cursor-pointer items-center gap-3 w-fit text-[15px] text-site-ink">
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
                    <Plus aria-hidden="true" />
                    {t('common.site.onboarding.addExperience', 'Add experience')}
                  </PillButton>
                </div>
              </div>
            )}

            {/* Step 5: Education */}
            {currentStep === 5 && (
              <div className="space-y-5" onKeyDown={addOnEnter(canAddEducation, handleAddEducation)}>
                {formData.education.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-site-ink">
                      {t('common.site.onboarding.addedEducation', 'Added education')}
                    </p>
                    <ul className="mt-2.5 space-y-2">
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
                <div className={addCardClass}>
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

                  <div className={dateGridClass}>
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

                  <label htmlFor="educationForm.current" className="relative flex min-h-11 cursor-pointer items-center gap-3 w-fit text-[15px] text-site-ink">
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
                    <Plus aria-hidden="true" />
                    {t('common.site.onboarding.addEducation', 'Add education')}
                  </PillButton>
                </div>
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
        </StepTransition>

      <div role="alert">
        {saveError && (
          <p className="mt-5 flex items-start gap-2 rounded-field bg-site-danger/10 px-3.5 py-3 text-sm text-site-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{saveError}</span>
          </p>
        )}
      </div>

      <StepNav
        className="mt-6 sm:mt-8"
        onBack={currentStep > 0 ? handleBack : undefined}
        loading={isLoading}
        nextArrow={!isLastStep}
        nextLabel={nextLabel}
      />
      </form>
    </AuthLayout>
  );
};

export default Onboarding;
