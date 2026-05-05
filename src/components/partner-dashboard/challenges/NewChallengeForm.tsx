import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';
import WelcomeSection from '@/components/dashboard/WelcomeSection';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, X, Plus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { db, storage } from '@/lib/firebase';
import { getCurrencySymbol, getCurrencyInputPadding, formatCurrency, DEFAULT_CURRENCY, type CurrencyCode } from '@/lib/currency';
import { CurrencySelect } from '@/components/ui/currency-select';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc, getDoc, arrayUnion, increment } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { toast } from 'sonner';
import { query, collection, where, getDocs } from 'firebase/firestore';
import LoadingScreen from '@/components/dashboard/LoadingScreen';

export const NewChallengeForm = ({setActiveView, editMode=false, existingChallenge = null}) => {

  console.log('Edit Mode:', editMode, existingChallenge);
  // New challenge form state
  const [challengeData, setChallengeData] = useState(() => {
    if (editMode && existingChallenge) {
      // When editing, use the existing challenge data
      return {
        ...existingChallenge,
        // Ensure all expected fields exist
        timeline: existingChallenge.timeline || [
          { phase: 'Judging', startDate: '', endDate: '' },
          { phase: 'Announcement', startDate: '', endDate: '' }
        ],
        resources: existingChallenge.resources || [],
        faq: existingChallenge.faq || [],
        judges: existingChallenge.judges || [],
        categories: existingChallenge.categories || [],
        skills: existingChallenge.skills || [],
        companyInfo: existingChallenge.companyInfo || {
          name: '',
          logo: null,
          logoUrl: '',
          website: '',
          contactEmail: ''
        },
      };
    } else {
      // When creating, use the default values
      return {
        id: uuidv4(),
        title: '',
        description: '',
        prize: '',
        prizeDistribution: {
          first: 0,
          second: 0,
          third: 0,
          additional: []
        },
        total_prize: 0,
        currency: DEFAULT_CURRENCY as string,
        deadline: '',
        requirements: '',
        categories: [],
        skills: [],
        status: 'draft',
        maxParticipants: '',
        submissionFormat: 'github', // or 'file' or 'url'
        evaluationCriteria: '',
        termsAndConditions: '',
        coverImage: null,
        coverImageUrl: '',
        companyInfo: {
          name: '',
          logo: null,
          logoUrl: '',
          website: '',
          contactEmail: ''
        },
        timeline: [
          { phase: 'Judging', startDate: '', endDate: '' },
          { phase: 'Announcement', startDate: '', endDate: '' }
        ],
        visibility: 'public',
        allowTeams: true,
        maxTeamSize: 5,
        judges: [],
        resources: [],
        faq: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: '' 
      };
    }
  });

  // For free-form input of categories and skills
  const [newCategory, setNewCategory] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('basic');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const { user } = useAuth();
  const { t } = useI18n();


  // Fetch organization data when component mounts
  useEffect(() => {
    const fetchOrganizationData = async () => {
      if (!user || !user.uid) return;
      
      setIsLoading(true);
      try {
        // Use organization from user context if available
        if (user.organization) {
          setChallengeData(prevData => {
            const updatedData = { ...prevData, createdBy: user.uid };
            
            updatedData.companyInfo = {
              ...updatedData.companyInfo,
              name: user.organization.name || updatedData.companyInfo.name,
              logoUrl: user.organization.logo || updatedData.companyInfo.logoUrl,
              website: user.organization.website || updatedData.companyInfo.website,
              contactEmail: user.email || updatedData.companyInfo.contactEmail
            };
            
            return updatedData;
          });
        } else {
          // Fallback to querying if not in context (legacy behavior)
          const orgQuery = query(collection(db, 'organizations'), where('created_by', '==', user.uid));
          const orgSnapshot = await getDocs(orgQuery);
          const orgDoc = orgSnapshot.docs.length > 0 ? orgSnapshot.docs[0] : null;
    
          console.log('Organization document:', orgDoc?.exists(), orgDoc?.data());
          
          setChallengeData(prevData => {
            const updatedData = { ...prevData, createdBy: user.uid };
            
            if (orgDoc && orgDoc.exists()) {
              const orgData = orgDoc.data();
              updatedData.companyInfo = {
                ...updatedData.companyInfo,
                name: orgData.name || updatedData.companyInfo.name,
                logoUrl: orgData.logoUrl || updatedData.companyInfo.logoUrl,
                website: orgData.website || updatedData.companyInfo.website,
                contactEmail: user.email || updatedData.companyInfo.contactEmail
              };
            }
            
            return updatedData;
          });
        }
  
      } catch (error) {
        console.error("Error fetching organization data:", error);
        toast.error(t('common.partner.toastOrgFetchFailed', 'Error fetching organization data. Please try again.'));
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchOrganizationData();
  }, [user]);

  const handleAddCategory = () => {
    if (newCategory.trim() && !challengeData.categories.includes(newCategory.trim())) {
      setChallengeData({
        ...challengeData,
        categories: [...challengeData.categories, newCategory.trim()]
      });
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (category) => {
    setChallengeData({
      ...challengeData,
      categories: challengeData.categories.filter(c => c !== category)
    });
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !challengeData.skills.includes(newSkill.trim())) {
      setChallengeData({
        ...challengeData,
        skills: [...challengeData.skills, newSkill.trim()]
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setChallengeData({
      ...challengeData,
      skills: challengeData.skills.filter(s => s !== skill)
    });
  };

  const handleAddResource = () => {
    setChallengeData({
      ...challengeData,
      resources: [...challengeData.resources, { title: '', link: '', type: 'link' }]
    });
  };

  const handleAddFaq = () => {
    setChallengeData({
      ...challengeData,
      faq: [...challengeData.faq, { question: '', answer: '' }]
    });
  };

  const handleAddJudge = () => {
    setChallengeData({
      ...challengeData,
      judges: [...challengeData.judges, { name: '', email: '', organization: '', title: '' }]
    });
  };

  const handleUploadImage = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
  
    if (field === 'coverImage') {
      // If replacing an existing image, keep track of the original URL 
      // in case we want to restore it
      const previousImageUrl = challengeData.coverImageUrl;
      
      setChallengeData({ 
        ...challengeData, 
        coverImage: file,
        // Keep old URL for preview until new image is uploaded 
        _previousCoverImageUrl: previousImageUrl 
      });
    } else if (field === 'companyLogo') {
      const previousLogoUrl = challengeData.companyInfo.logoUrl;
      
      setChallengeData({ 
        ...challengeData, 
        companyInfo: { 
          ...challengeData.companyInfo, 
          logo: file,
          // Keep old URL for preview until new image is uploaded
          _previousLogoUrl: previousLogoUrl
        } 
      });
    }
  };

  const updateTimelinePhase = (index, field, value) => {
    const updatedTimeline = [...challengeData.timeline];
    updatedTimeline[index] = { ...updatedTimeline[index], [field]: value };
    setChallengeData({ ...challengeData, timeline: updatedTimeline });
  };

  const updateResource = (index, field, value) => {
    const updatedResources = [...challengeData.resources];
    updatedResources[index] = { ...updatedResources[index], [field]: value };
    setChallengeData({ ...challengeData, resources: updatedResources });
  };

  const updateFaq = (index, field, value) => {
    const updatedFaq = [...challengeData.faq];
    updatedFaq[index] = { ...updatedFaq[index], [field]: value };
    setChallengeData({ ...challengeData, faq: updatedFaq });
  };

  const updateJudge = (index, field, value) => {
    const updatedJudges = [...challengeData.judges];
    updatedJudges[index] = { ...updatedJudges[index], [field]: value };
    setChallengeData({ ...challengeData, judges: updatedJudges });
  };

  const uploadImage = async (file: File, path: string): Promise<string> => {
    try {
      // Create a storage reference
      const storageRef = ref(storage, path);
      
      // Upload the file
      const snapshot = await uploadBytes(storageRef, file);
      
      // Get and return the download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

    // Helper function to calculate total allocated prize amount
  const calculateTotalAllocated = (prizeDistribution) => {
    if (!prizeDistribution) return 0;
    
    let total = 0;
    total += prizeDistribution.first || 0;
    total += prizeDistribution.second || 0;
    total += prizeDistribution.third || 0;
    
    if (prizeDistribution.additional && prizeDistribution.additional.length > 0) {
      prizeDistribution.additional.forEach(prize => {
        total += prize.amount || 0;
      });
    }
    
    return total;
  };

  
  // Function to upload images to storage
  const uploadImages = async () => {
    let updatedChallenge = { ...challengeData };
    setIsSubmitting(true);
    
    try {
      // Upload cover image if there's a new file
      if (challengeData.coverImage) {
        const coverImagePath = `challenges/${challengeData.id}/cover`;
        const coverImageUrl = await uploadImage(challengeData.coverImage, coverImagePath);
        updatedChallenge.coverImageUrl = coverImageUrl;
        updatedChallenge.coverImage = null; // Clear file reference after upload
      }
      
      // Upload company logo if there's a new file
      if (challengeData.companyInfo.logo) {
        const logoPath = `challenges/${challengeData.id}/company_logo`;
        const logoUrl = await uploadImage(challengeData.companyInfo.logo, logoPath);
        updatedChallenge.companyInfo = {
          ...updatedChallenge.companyInfo,
          logoUrl: logoUrl,
          logo: null // Clear file reference after upload
        };
      }
      
      return updatedChallenge;
    } catch (error) {
      console.error("Error uploading images:", error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Function to save challenge to Firestore
  const saveChallenge = async (challengeData, status) => {
    try {
      setIsSubmitting(true);
      
      // Prepare challenge data for Firestore
      const { coverImage, companyInfo, ...rest } = challengeData;
      
      const preparedData = {
        ...rest,
        status,
        companyInfo,
        updatedAt: new Date(),
        organizationId: user?.organization?.id,
        // Keep original creator if editing, otherwise set to current user
        createdBy: challengeData.createdBy || user?.uid
      };
      
      // Save to firebase
      try {
        const docRef = doc(db, 'challenges', preparedData.id);
        await setDoc(docRef, preparedData, { merge: true });
        
        // Also save reference in organization's challenges subcollection
        if (user?.organization?.id) {
          const orgChallengeRef = doc(db, 'organizations', user.organization.id, 'challenges', preparedData.id);
          await setDoc(orgChallengeRef, {
            id: preparedData.id,
            title: preparedData.title,
            status: preparedData.status,
            deadline: preparedData.deadline,
            createdAt: preparedData.createdAt,
            updatedAt: preparedData.updatedAt,
          }, { merge: true });

          const orgStatsRef = doc(db, 'stats', `org_${user.organization.id}`);
          const statsUpdate: Record<string, any> = {
            'totalChallenges.challengeIds': arrayUnion(preparedData.id),
          };

          if (status === 'active') {
            statsUpdate['activeChallenges.activeChallengeIds'] = arrayUnion(preparedData.id);

            const prizeAmount = preparedData.total_prize || 0;
            if (prizeAmount > 0) {
              const orgStatsSnap = await getDoc(orgStatsRef);
              const prizeAddedIds = orgStatsSnap.data()?.totalPrizePool?.prizeAddedChallengeIds || [];
              if (!prizeAddedIds.includes(preparedData.id)) {
                statsUpdate['totalPrizePool.value'] = increment(prizeAmount);
                statsUpdate['totalPrizePool.prizeAddedChallengeIds'] = arrayUnion(preparedData.id);
              }
            }
          }

          await setDoc(orgStatsRef, statsUpdate, { merge: true });
        }
      } catch (error) {
        console.error('Error adding document:', error);
        throw error;
      }
    
    } catch (error) {
      console.error("Error saving challenge:", error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabForField: Record<string, string> = {
    title: 'basic',
    description: 'basic',
    total_prize: 'basic',
    deadline: 'basic',
    companyName: 'basic',
    contactEmail: 'basic',
    evaluationCriteria: 'details',
    termsAndConditions: 'additional',
  };

  const validateAllFields = (): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!challengeData.title.trim()) {
      errors.title = t('common.partner.validationTitle', 'Challenge title is required');
    }
    if (!challengeData.description.trim()) {
      errors.description = t('common.partner.validationDescription', 'Challenge description is required');
    }
    if (!challengeData.total_prize || challengeData.total_prize <= 0) {
      errors.total_prize = t('common.partner.validationPrize', 'Total prize amount is required');
    }
    if (!challengeData.deadline) {
      errors.deadline = t('common.partner.validationDeadline', 'Submission deadline is required');
    }
    if (!challengeData.companyInfo?.name?.trim()) {
      errors.companyName = t('common.partner.validationCompanyName', 'Company name is required');
    }
    if (!challengeData.companyInfo?.contactEmail?.trim()) {
      errors.contactEmail = t('common.partner.validationContactEmail', 'Contact email is required');
    }
    if (!challengeData.evaluationCriteria?.trim()) {
      errors.evaluationCriteria = t('common.partner.validationEvaluation', 'Evaluation criteria is required');
    }
    if (!challengeData.termsAndConditions?.trim()) {
      errors.termsAndConditions = t('common.partner.validationTerms', 'Terms and conditions are required');
    }

    return errors;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    const errors = validateAllFields();
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      const targetTab = tabForField[firstErrorField];
      if (targetTab && targetTab !== activeTab) {
        setActiveTab(targetTab);
      }
      toast.error(t('common.partner.toastValidationFailed', 'Please fill in all required fields before submitting.'));
      return;
    }
    
    try {
      const challengeWithImages = await uploadImages();
      await saveChallenge(challengeWithImages, 'active');
      
      const successMessage = editMode
        ? t('common.partner.toastChallengeUpdated', 'Challenge updated successfully!')
        : t('common.partner.toastChallengeCreated', 'Challenge created successfully!');
      toast.success(successMessage);
      
      setActiveView('challenges');
    } catch (error) {
      const errorMessage = editMode
        ? t('common.partner.toastUpdateFailed', 'Error updating challenge. Please try again.')
        : t('common.partner.toastCreateFailed', 'Error creating challenge. Please try again.');
      toast.error(errorMessage);
    }
  };

  const onCancel = () => {
    // Handle cancel action here
    setActiveView('challenges')
  };

  const onSaveDraft = async () => {
    try {
      // First upload images
      const challengeWithImages = await uploadImages();
      
      // Then save to Firestore with 'draft' status
      await saveChallenge(challengeWithImages, 'draft');
      
      toast.success(t('common.partner.toastDraftSaved', 'Draft saved successfully!'));
      
      // Navigate to challenges tab after saving draft
      setActiveView('challenges');
    } catch (error) {
      toast.error(t('common.partner.toastDraftSaveFailed', 'Error saving draft. Please try again.'));
    }
  };


  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div>
        <form onSubmit={onSubmit} className="space-y-5 sm:space-y-6 lg:space-y-8 mt-5">
          {/* Form Title */}
          <WelcomeSection 
              title={editMode ? t('common.partner.editChallengeFormTitle', 'Edit Challenge') : t('common.partner.createChallengeFormTitle', 'Create a New Challenge / Hackathon')} 
              subtitle={editMode ? t('common.partner.editChallengeFormSubtitle', "Update your challenge details below.") : t('common.partner.createChallengeFormSubtitle', "Fill in the details below to create a new challenge.")} 
            />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 gap-1 overflow-x-auto">
              <TabsTrigger 
                value="basic"
                className="relative data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 rounded-lg text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">{t('common.partner.tabBasicInfo', 'Basic Info')}</span>
                <span className="sm:hidden">{t('common.partner.tabBasic', 'Basic')}</span>
                {Object.keys(validationErrors).some(k => tabForField[k] === 'basic') && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />}
              </TabsTrigger>
              <TabsTrigger 
                value="details"
                className="relative data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 rounded-lg text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">{t('common.partner.tabChallengeDetails', 'Challenge Details')}</span>
                <span className="sm:hidden">{t('common.partner.details', 'Details')}</span>
                {Object.keys(validationErrors).some(k => tabForField[k] === 'details') && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />}
              </TabsTrigger>
              <TabsTrigger 
                value="requirements"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 rounded-lg text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">{t('common.partner.technicalReqsLabel', 'Requirements')}</span>
                <span className="sm:hidden">{t('common.partner.tabReqs', 'Reqs')}</span>
              </TabsTrigger>
              <TabsTrigger 
                value="timeline"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 rounded-lg text-xs sm:text-sm"
              >
                {t('common.partner.timeline', 'Timeline')}
              </TabsTrigger>
              <TabsTrigger 
                value="additional"
                className="relative data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-slate-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all duration-200 rounded-lg text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">{t('common.partner.tabAdditional', 'Additional Options')}</span>
                <span className="sm:hidden">{t('common.partner.tabMore', 'More')}</span>
                {Object.keys(validationErrors).some(k => tabForField[k] === 'additional') && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />}
              </TabsTrigger>
            </TabsList>
            
            {/* Basic Info Tab */}
            <TabsContent value="basic" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">{t('common.partner.challengeTitleLabel', 'Challenge Title*')}</label>
                    <Input
                      value={challengeData.title}
                      onChange={(e) => { setChallengeData({ ...challengeData, title: e.target.value }); setValidationErrors(prev => { const { title, ...rest } = prev; return rest; }); }}
                      placeholder={t('common.partner.challengeTitlePlaceholder', 'Enter challenge title')}
                      className={`bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white ${validationErrors.title ? 'border-red-500 dark:border-red-500' : ''}`}
                    />
                    {validationErrors.title && <p className="text-xs text-red-500 mt-1">{validationErrors.title}</p>}
                  </div>
                  
                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">{t('common.partner.challengeDescriptionLabel', 'Challenge Description*')}</label>
                    <textarea
                      className={`w-full min-h-[150px] rounded-md border p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 ${validationErrors.description ? 'border-red-500 dark:border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                      value={challengeData.description}
                      onChange={(e) => { setChallengeData({ ...challengeData, description: e.target.value }); setValidationErrors(prev => { const { description, ...rest } = prev; return rest; }); }}
                      placeholder={t('common.partner.challengeDescriptionPlaceholder', 'Describe your challenge in detail')}
                    />
                    {validationErrors.description && <p className="text-xs text-red-500 mt-1">{validationErrors.description}</p>}
                  </div>
                  
                  {/* Prize Distribution Section */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">{t('common.partner.totalPrizeAmountLabel', 'Total Prize Amount*')}</label>
                      <div className="flex gap-2">
                        <CurrencySelect
                          value={challengeData.currency || DEFAULT_CURRENCY}
                          onChange={(code: CurrencyCode) => setChallengeData({ ...challengeData, currency: code })}
                          className="w-[130px] shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                        <div className="flex-1">
                          <Input
                            type="number"
                            min="0"
                            value={challengeData.total_prize}
                            onChange={(e) => {
                              const total = parseFloat(e.target.value) || 0;
                              setChallengeData({ 
                                ...challengeData, 
                                total_prize: total,
                                prizeDistribution: {
                                  ...challengeData.prizeDistribution,
                                  first: total > 0 ? Math.round(total * 0.6) : 0,
                                  second: total > 0 ? Math.round(total * 0.3) : 0,
                                  third: total > 0 ? Math.round(total * 0.1) : 0
                                }
                              });
                              setValidationErrors(prev => { const { total_prize, ...rest } = prev; return rest; });
                            }}
                            placeholder="0.00"
                            className={`bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white ${validationErrors.total_prize ? 'border-red-500 dark:border-red-500' : ''}`}
                          />
                        </div>
                      </div>
                      {validationErrors.total_prize ? <p className="text-xs text-red-500 mt-1">{validationErrors.total_prize}</p> : <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('common.partner.prizePoolHint', 'Select currency and enter the total prize pool amount')}</p>}
                    </div>
                  
                    <div>
                      <label className="block text-sm font-medium mb-3 text-slate-700 dark:text-slate-300">{t('common.partner.prizeDistributionLabel', 'Prize Distribution')}</label>
                      <div className="space-y-3 border border-slate-200 dark:border-slate-700 rounded-md p-4 bg-slate-50 dark:bg-slate-800">
                        {/* First place */}
                        <div className="grid grid-cols-5 gap-2 items-center">
                          <div className="col-span-2 flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center text-white font-bold">
                              1
                            </div>
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t('common.partner.firstPlaceLabel', 'First Place')}</label>
                          </div>
                          <div className="col-span-3 relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 text-xs pointer-events-none">{getCurrencySymbol(challengeData.currency)}</span>
                            <Input
                              type="number"
                              min="0"
                              value={challengeData.prizeDistribution?.first || 0}
                              onChange={(e) => setChallengeData({
                                ...challengeData,
                                prizeDistribution: {
                                  ...challengeData.prizeDistribution,
                                  first: parseFloat(e.target.value) || 0
                                }
                              })}
                              className={`${getCurrencyInputPadding(challengeData.currency)} bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white`}
                            />
                          </div>
                        </div>
                  
                        {/* Second place */}
                        <div className="grid grid-cols-5 gap-2 items-center">
                          <div className="col-span-2 flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center text-white font-bold">
                              2
                            </div>
                            <label className="text-sm font-medium">{t('common.partner.secondPlaceLabel', 'Second Place')}</label>
                          </div>
                          <div className="col-span-3 relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 text-xs pointer-events-none">{getCurrencySymbol(challengeData.currency)}</span>
                            <Input
                              type="number"
                              min="0"
                              value={challengeData.prizeDistribution?.second || 0}
                              onChange={(e) => setChallengeData({
                                ...challengeData,
                                prizeDistribution: {
                                  ...challengeData.prizeDistribution,
                                  second: parseFloat(e.target.value) || 0
                                }
                              })}
                              className={getCurrencyInputPadding(challengeData.currency)}
                            />
                          </div>
                        </div>
                  
                        {/* Third place */}
                        <div className="grid grid-cols-5 gap-2 items-center">
                          <div className="col-span-2 flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-amber-700 flex items-center justify-center text-white font-bold">
                              3
                            </div>
                            <label className="text-sm font-medium">{t('common.partner.thirdPlaceLabel', 'Third Place')}</label>
                          </div>
                          <div className="col-span-3 relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 text-xs pointer-events-none">{getCurrencySymbol(challengeData.currency)}</span>
                            <Input
                              type="number"
                              min="0"
                              value={challengeData.prizeDistribution?.third || 0}
                              onChange={(e) => setChallengeData({
                                ...challengeData,
                                prizeDistribution: {
                                  ...challengeData.prizeDistribution,
                                  third: parseFloat(e.target.value) || 0
                                }
                              })}
                              className={getCurrencyInputPadding(challengeData.currency)}
                            />
                          </div>
                        </div>
                  
                        {/* Additional prizes */}
                        {challengeData.prizeDistribution?.additional?.map((prize, index) => (
                          <div key={index} className="grid grid-cols-5 gap-2 items-center">
                            <div className="col-span-2">
                              <Input
                                value={prize.name}
                                onChange={(e) => {
                                  const updatedAdditional = [...(challengeData.prizeDistribution?.additional || [])];
                                  updatedAdditional[index] = { ...updatedAdditional[index], name: e.target.value };
                                  setChallengeData({
                                    ...challengeData,
                                    prizeDistribution: {
                                      ...challengeData.prizeDistribution,
                                      additional: updatedAdditional
                                    }
                                  });
                                }}
                                placeholder={t('common.partner.prizeNamePlaceholder', 'Prize name (e.g., Best UI)')}
                              />
                            </div>
                            <div className="col-span-2 relative">
                              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 dark:text-slate-400 text-xs pointer-events-none">{getCurrencySymbol(challengeData.currency)}</span>
                              <Input
                                type="number"
                                min="0"
                                value={prize.amount}
                                onChange={(e) => {
                                  const updatedAdditional = [...(challengeData.prizeDistribution?.additional || [])];
                                  updatedAdditional[index] = { 
                                    ...updatedAdditional[index], 
                                    amount: parseFloat(e.target.value) || 0 
                                  };
                                  setChallengeData({
                                    ...challengeData,
                                    prizeDistribution: {
                                      ...challengeData.prizeDistribution,
                                      additional: updatedAdditional
                                    }
                                  });
                                }}
                                className={getCurrencyInputPadding(challengeData.currency)}
                              />
                            </div>
                            <div className="col-span-1 flex justify-end">
                              <Button 
                                type="button" 
                                variant="ghost" 
                                size="icon"
                                onClick={() => {
                                  const updatedAdditional = [...(challengeData.prizeDistribution?.additional || [])];
                                  updatedAdditional.splice(index, 1);
                                  setChallengeData({
                                    ...challengeData,
                                    prizeDistribution: {
                                      ...challengeData.prizeDistribution,
                                      additional: updatedAdditional
                                    }
                                  });
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                  
                        {/* Add prize button */}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() => {
                            setChallengeData({
                              ...challengeData,
                              prizeDistribution: {
                                ...challengeData.prizeDistribution,
                                additional: [
                                  ...(challengeData.prizeDistribution?.additional || []),
                                  { name: '', amount: 0 }
                                ]
                              }
                            });
                          }}
                        >
                          {t('common.partner.addSpecialPrize', '+ Add Special Prize')}
                        </Button>
                  
                        {/* Summary */}
                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                          <span className="text-sm font-medium">{t('common.partner.totalAllocated', 'Total Allocated:')}</span>
                          <span className="font-bold">
                            {formatCurrency(calculateTotalAllocated(challengeData.prizeDistribution), challengeData.currency)}
                          </span>
                        </div>
                        
                        {/* Warning if allocation doesn't match total */}
                        {calculateTotalAllocated(challengeData.prizeDistribution) !== challengeData.total_prize && (
                          <div className="text-amber-600 text-sm flex items-center gap-1 mt-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {t('common.partner.allocatedMismatch', "Allocated amount doesn't match total prize pool")}
                          </div>
                        )}
                      </div>
                    </div>
                  
                    <div>
                      <label className="block text-sm font-medium mb-1">{t('common.partner.additionalPrizeDetails', 'Additional Prize Details')}</label>
                      <textarea
                        className="w-full min-h-[100px] rounded-md border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        value={challengeData.prize}
                        onChange={(e) => setChallengeData({ ...challengeData, prize: e.target.value })}
                        placeholder={t('common.partner.additionalPrizePlaceholder', 'Describe any additional prizes, benefits, or opportunities for winners (e.g., mentorship, interviews, etc.)')}
                      />
                    </div>
                  </div>

                  {/* Deadline */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.finalDeadlineLabel', 'Final Submission Deadline*')}</label>
                    <Input
                      type="date"
                      value={challengeData.deadline}
                      onChange={(e) => { setChallengeData({ ...challengeData, deadline: e.target.value }); setValidationErrors(prev => { const { deadline, ...rest } = prev; return rest; }); }}
                      className={validationErrors.deadline ? 'border-red-500 dark:border-red-500' : ''}
                    />
                    {validationErrors.deadline && <p className="text-xs text-red-500 mt-1">{validationErrors.deadline}</p>}
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Cover Image */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.coverImage', 'Cover Image')}</label>
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-md p-6 text-center">
                      {challengeData.coverImage ? (
                        <div className="space-y-2">
                          <p>{challengeData.coverImage.name}</p>
                          <button 
                            type="button" 
                            className="text-red-500 text-sm"
                            onClick={() => setChallengeData({ ...challengeData, coverImage: null })}
                          >
                            {t('common.partner.remove', 'Remove')}
                          </button>
                        </div>
                      ) : challengeData.coverImageUrl ? (
                        <div className="space-y-2">
                          <div className="relative w-full h-32 mb-2">
                            <img 
                              src={challengeData.coverImageUrl} 
                              alt="Cover" 
                              className="h-full w-auto mx-auto object-contain"
                            />
                          </div>
                          <p className="text-sm">{t('common.partner.currentCoverImage', 'Current cover image')}</p>
                          <div className="flex justify-center gap-2">
                            <button 
                              type="button" 
                              className="text-red-500 text-sm"
                              onClick={() => setChallengeData({ 
                                ...challengeData, 
                                coverImageUrl: '' 
                              })}
                            >
                              {t('common.partner.remove', 'Remove')}
                            </button>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleUploadImage(e, 'coverImage')}
                              className="hidden"
                              id="cover-image-replace"
                            />
                            <label 
                              htmlFor="cover-image-replace" 
                              className="text-primary text-sm cursor-pointer"
                            >
                              {t('common.partner.replace', 'Replace')}
                            </label>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" />
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {t('common.partner.dragDropImage', 'Drag and drop an image, or click to select')}
                          </p>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadImage(e, 'coverImage')}
                            className="hidden"
                            id="cover-image-upload"
                          />
                          <label 
                            htmlFor="cover-image-upload" 
                            className="inline-block px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-md text-sm cursor-pointer text-slate-700 dark:text-slate-300"
                          >
                            {t('common.partner.selectImage', 'Select Image')}
                          </label>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('common.partner.recommendedSize', 'Recommended size: 1200x630px')}</p>
                  </div>
                  
                  {/* Company Info */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium">{t('common.partner.companyInformation', 'Company Information')}</label>
                    
                    <div>
                      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">{t('common.partner.companyNameLabel', 'Company Name*')}</label>
                      <Input
                        value={challengeData.companyInfo.name}
                        onChange={(e) => { setChallengeData({ ...challengeData, companyInfo: { ...challengeData.companyInfo, name: e.target.value } }); setValidationErrors(prev => { const { companyName, ...rest } = prev; return rest; }); }}
                        placeholder={t('common.partner.companyNamePlaceholder', 'Enter company name')}
                        className={validationErrors.companyName ? 'border-red-500 dark:border-red-500' : ''}
                      />
                      {validationErrors.companyName && <p className="text-xs text-red-500 mt-1">{validationErrors.companyName}</p>}
                    </div>
                    
                    <div>
                      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">{t('common.partner.companyWebsite', 'Company Website')}</label>
                      <Input
                        type="url"
                        value={challengeData.companyInfo.website}
                        onChange={(e) => setChallengeData({ 
                          ...challengeData, 
                          companyInfo: { ...challengeData.companyInfo, website: e.target.value } 
                        })}
                        placeholder={t('common.partner.companyWebsitePlaceholder', 'https://example.com')}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">{t('common.partner.contactEmailLabel', 'Contact Email*')}</label>
                      <Input
                        type="email"
                        value={challengeData.companyInfo.contactEmail}
                        onChange={(e) => { setChallengeData({ ...challengeData, companyInfo: { ...challengeData.companyInfo, contactEmail: e.target.value } }); setValidationErrors(prev => { const { contactEmail, ...rest } = prev; return rest; }); }}
                        placeholder={t('common.partner.contactEmailPlaceholder', 'contact@example.com')}
                        className={validationErrors.contactEmail ? 'border-red-500 dark:border-red-500' : ''}
                      />
                      {validationErrors.contactEmail && <p className="text-xs text-red-500 mt-1">{validationErrors.contactEmail}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            {/* Challenge Details Tab */}
            <TabsContent value="details" className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Categories - Now free-form input */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.categoriesLabel', 'Categories*')}</label>
                    <div className="flex space-x-2 mb-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder={t('common.partner.addCategoryPlaceholder', 'Add a category')}
                        className="flex-grow"
                      />
                      <Button 
                        type="button" 
                        onClick={handleAddCategory}
                        size="icon"
                        variant="outline"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {challengeData.categories.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {challengeData.categories.map((category) => (
                          <div 
                            key={category} 
                            className="flex items-center space-x-1 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300"
                          >
                            <span>{category}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveCategory(category)}
                              className="text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t('common.partner.noCategoriesYet', 'No categories added yet')}</p>
                    )}
                  </div>
                  
                  {/* Required Skills - Now free-form input */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.requiredSkillsLabel', 'Required Skills')}</label>
                    <div className="flex space-x-2 mb-2">
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder={t('common.partner.addSkillPlaceholder', 'Add a required skill')}
                        className="flex-grow"
                      />
                      <Button 
                        type="button" 
                        onClick={handleAddSkill}
                        size="icon"
                        variant="outline"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {challengeData.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {challengeData.skills.map((skill) => (
                          <div 
                            key={skill} 
                            className="flex items-center space-x-1 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300"
                          >
                            <span>{skill}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveSkill(skill)}
                              className="text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t('common.partner.noSkillsYet', 'No skills added yet')}</p>
                    )}
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Submission Format */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.submissionFormatLabel', 'Submission Format*')}</label>
                    <select
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      value={challengeData.submissionFormat}
                      onChange={(e) => setChallengeData({ ...challengeData, submissionFormat: e.target.value })}
                    >
                      <option value="github">{t('common.partner.optionGithub', 'GitHub Repository')}</option>
                      <option value="file">{t('common.partner.optionFile', 'File Upload')}</option>
                      <option value="url">{t('common.partner.optionUrl', 'URL / Demo Link')}</option>
                      <option value="custom">{t('common.partner.optionCustom', 'Custom Requirements')}</option>
                    </select>
                  </div>
                  
                  {/* Max Participants */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.maxParticipantsLabel', 'Max Participants')}</label>
                    <Input
                      type="number"
                      min="0"
                      value={challengeData.maxParticipants}
                      onChange={(e) => setChallengeData({ ...challengeData, maxParticipants: e.target.value })}
                      placeholder={t('common.partner.maxParticipantsPlaceholder', 'Leave blank for unlimited')}
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('common.partner.maxParticipantsHint', 'Leave blank for unlimited participants')}</p>
                  </div>
                  
                  {/* Evaluation Criteria */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.evaluationCriteriaLabel', 'Evaluation Criteria*')}</label>
                    <textarea
                      className={`w-full min-h-[100px] rounded-md border p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white ${validationErrors.evaluationCriteria ? 'border-red-500 dark:border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                      value={challengeData.evaluationCriteria}
                      onChange={(e) => { setChallengeData({ ...challengeData, evaluationCriteria: e.target.value }); setValidationErrors(prev => { const { evaluationCriteria, ...rest } = prev; return rest; }); }}
                      placeholder={t('common.partner.evaluationCriteriaPlaceholder', 'Explain how submissions will be evaluated')}
                    />
                    {validationErrors.evaluationCriteria && <p className="text-xs text-red-500 mt-1">{validationErrors.evaluationCriteria}</p>}
                  </div>
                </div>
              </div>
            </TabsContent>
            
            {/* Requirements Tab */}
            <TabsContent value="requirements" className="space-y-6">
              {/* Technical Requirements */}
              <div>
                <label className="block text-sm font-medium mb-1">{t('common.partner.technicalReqsLabel', 'Technical Requirements')}</label>
                <textarea
                  className="w-full min-h-[200px] rounded-md border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  value={challengeData.requirements}
                  onChange={(e) => setChallengeData({ ...challengeData, requirements: e.target.value })}
                  placeholder={t('common.partner.technicalReqsPlaceholder', 'Describe any technical requirements or constraints for the challenge')}
                />
              </div>
              
              {/* Add Resources */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">{t('common.partner.resourcesMaterialsLabel', 'Resources & Materials')}</label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleAddResource}
                    size="sm"
                  >
                    {t('common.partner.addResource', 'Add Resource')}
                  </Button>
                </div>
                
                {challengeData.resources.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t('common.partner.noResourcesYet', 'No resources added yet')}</p>
                ) : (
                  <div className="space-y-3">
                    {challengeData.resources.map((resource, index) => (
                      <div key={index} className="grid grid-cols-8 gap-2 items-start">
                        <div className="col-span-3">
                          <Input
                            value={resource.title}
                            onChange={(e) => updateResource(index, 'title', e.target.value)}
                            placeholder={t('common.partner.resourceTitlePlaceholder', 'Resource title')}
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            value={resource.link}
                            onChange={(e) => updateResource(index, 'link', e.target.value)}
                            placeholder={t('common.partner.resourceLinkPlaceholder', 'URL or description')}
                          />
                        </div>
                        <div className="col-span-1">
                          <select
                            className="w-full rounded-md border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                            value={resource.type}
                            onChange={(e) => updateResource(index, 'type', e.target.value)}
                          >
                            <option value="link">{t('common.partner.typeLink', 'Link')}</option>
                            <option value="api">{t('common.partner.typeApi', 'API')}</option>
                            <option value="dataset">{t('common.partner.typeDataset', 'Dataset')}</option>
                            <option value="doc">{t('common.partner.typeDoc', 'Documentation')}</option>
                          </select>
                        </div>
                        <div className="col-span-1">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              const updatedResources = [...challengeData.resources];
                              updatedResources.splice(index, 1);
                              setChallengeData({ ...challengeData, resources: updatedResources });
                            }}
                            size="icon"
                            className="h-9 w-9"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* FAQs */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">{t('common.partner.faqLabel', 'Frequently Asked Questions')}</label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleAddFaq}
                    size="sm"
                  >
                    {t('common.partner.addFaq', 'Add FAQ')}
                  </Button>
                </div>
                
                {challengeData.faq.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t('common.partner.noFaqsYet', 'No FAQs added yet')}</p>
                ) : (
                  <div className="space-y-4">
                    {challengeData.faq.map((faq, index) => (
                      <div key={index} className="space-y-2 p-3 border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-800">
                        <div className="flex justify-between">
                          <label className="block text-xs text-slate-500 dark:text-slate-400">{t('common.partner.questionLabel', 'Question')}</label>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            onClick={() => {
                              const updatedFaqs = [...challengeData.faq];
                              updatedFaqs.splice(index, 1);
                              setChallengeData({ ...challengeData, faq: updatedFaqs });
                            }}
                            size="icon"
                            className="h-6 w-6 text-slate-400 dark:text-slate-500"
                          >
                            ×
                          </Button>
                        </div>
                        <Input
                          value={faq.question}
                          onChange={(e) => updateFaq(index, 'question', e.target.value)}
                          placeholder={t('common.partner.enterQuestion', 'Enter question')}
                        />
                        <label className="block text-xs text-slate-500 dark:text-slate-400 mt-2">{t('common.partner.answerLabel', 'Answer')}</label>
                        <textarea
                          className="w-full min-h-[80px] rounded-md border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                          value={faq.answer}
                          onChange={(e) => updateFaq(index, 'answer', e.target.value)}
                          placeholder={t('common.partner.enterAnswer', 'Enter answer')}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* Timeline Tab */}
            <TabsContent value="timeline" className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3">{t('common.partner.challengeTimelineLabel', 'Challenge Timeline')}</label>
                <div className="space-y-4">
                  {challengeData.timeline.map((phase, index) => (
                    <div key={index} className="grid grid-cols-3 gap-3 p-3 border border-gray-200 rounded-md">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">{phase.phase}</label>
                        <Input
                          value={phase.phase}
                          onChange={(e) => updateTimelinePhase(index, 'phase', e.target.value)}
                          placeholder={t('common.partner.phaseNamePlaceholder', 'Phase name')}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">{t('common.partner.startDateLabel', 'Start Date')}</label>
                        <Input
                          type="date"
                          value={phase.startDate}
                          onChange={(e) => updateTimelinePhase(index, 'startDate', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">{t('common.partner.endDateLabel', 'End Date')}</label>
                        <Input
                          type="date"
                          value={phase.endDate}
                          onChange={(e) => updateTimelinePhase(index, 'endDate', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Judges */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">{t('common.partner.judgesLabel', 'Judges / Evaluators')}</label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleAddJudge}
                    size="sm"
                  >
                    {t('common.partner.addJudge', 'Add Judge')}
                  </Button>
                </div>
                
                {challengeData.judges.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t('common.partner.noJudgesYet', 'No judges added yet')}</p>
                ) : (
                  <div className="space-y-3">
                    {challengeData.judges.map((judge, index) => (
                      <div key={index} className="grid grid-cols-9 gap-2 items-start">
                        <div className="col-span-2">
                          <Input
                            value={judge.name}
                            onChange={(e) => updateJudge(index, 'name', e.target.value)}
                            placeholder={t('common.partner.namePlaceholder', 'Name')}
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            type="email"
                            value={judge.email}
                            onChange={(e) => updateJudge(index, 'email', e.target.value)}
                            placeholder={t('common.partner.emailPlaceholder', 'Email')}
                          />
                        </div>
                        <div className="col-span-2">
                          <Input
                            value={judge.organization}
                            onChange={(e) => updateJudge(index, 'organization', e.target.value)}
                            placeholder={t('common.partner.organizationPlaceholder', 'Organization')}
                          />
                        </div>
                        <div className="col-span-1">
                          <Input
                            value={judge.title}
                            onChange={(e) => updateJudge(index, 'title', e.target.value)}
                            placeholder={t('common.partner.titlePlaceholder', 'Title')}
                          />
                        </div>
                        <div className="col-span-1">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              const updatedJudges = [...challengeData.judges];
                              updatedJudges.splice(index, 1);
                              setChallengeData({ ...challengeData, judges: updatedJudges });
                            }}
                            size="icon"
                            className="h-9 w-9"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* Additional Options Tab */}
            <TabsContent value="additional" className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Visibility */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.challengeVisibility', 'Challenge Visibility')}</label>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="visibility-public"
                          name="visibility"
                          value="public"
                          checked={challengeData.visibility === 'public'}
                          onChange={() => setChallengeData({ ...challengeData, visibility: 'public' })}
                        />
                        <label htmlFor="visibility-public">
                          <span className="font-medium">{t('common.settings.public', 'Public')}</span>
                          <p className="text-xs text-gray-500">{t('common.partner.visibleToEveryone', 'Visible to everyone')}</p>
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="visibility-private"
                          name="visibility"
                          value="private"
                          checked={challengeData.visibility === 'private'}
                          onChange={() => setChallengeData({ ...challengeData, visibility: 'private' })}
                        />
                        <label htmlFor="visibility-private">
                          <span className="font-medium">{t('common.settings.private', 'Private')}</span>
                          <p className="text-xs text-gray-500">{t('common.partner.accessibleByInvitation', 'Accessible by invitation only')}</p>
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="visibility-unlisted"
                          name="visibility"
                          value="unlisted"
                          checked={challengeData.visibility === 'unlisted'}
                          onChange={() => setChallengeData({ ...challengeData, visibility: 'unlisted' })}
                        />
                        <label htmlFor="visibility-unlisted">
                          <span className="font-medium">{t('common.events.unlisted', 'Unlisted')}</span>
                          <p className="text-xs text-gray-500">{t('common.partner.accessibleByDirectLink', 'Accessible only by direct link')}</p>
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  {/* Team Settings */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium">{t('common.partner.teamSettings', 'Team Settings')}</label>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="allow-teams" 
                        checked={challengeData.allowTeams}
                        onCheckedChange={(checked) => setChallengeData({ 
                          ...challengeData, 
                          allowTeams: checked === true 
                        })}
                      />
                      <label htmlFor="allow-teams" className="text-sm">{t('common.partner.allowTeamParticipation', 'Allow team participation')}</label>
                    </div>
                    
                    {challengeData.allowTeams && (
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">{t('common.partner.maxTeamSizeLabel', 'Maximum Team Size')}</label>
                        <Input
                          type="number"
                          min="2"
                          max="20"
                          value={challengeData.maxTeamSize}
                          onChange={(e) => setChallengeData({ ...challengeData, maxTeamSize: parseInt(e.target.value, 10) || 0 })}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Terms and Conditions */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('common.partner.termsConditionsLabel', 'Terms and Conditions*')}</label>
                    <textarea
                      className={`w-full min-h-[200px] rounded-md border p-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white ${validationErrors.termsAndConditions ? 'border-red-500 dark:border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
                      value={challengeData.termsAndConditions}
                      onChange={(e) => { setChallengeData({ ...challengeData, termsAndConditions: e.target.value }); setValidationErrors(prev => { const { termsAndConditions, ...rest } = prev; return rest; }); }}
                      placeholder={t('common.partner.termsConditionsPlaceholder', 'Enter terms and conditions that participants must agree to')}
                    />
                    {validationErrors.termsAndConditions && <p className="text-xs text-red-500 mt-1">{validationErrors.termsAndConditions}</p>}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3 sm:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setActiveView('preview-challenge', { challenge: challengeData })}
                className="w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {t('common.partner.previewBtn', 'Preview')}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={onSaveDraft}
                disabled={isSubmitting}
                className="w-full sm:w-auto text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {isSubmitting ? t('common.partner.saving', 'Saving...') : t('common.partner.saveDraft', 'Save as Draft')}
              </Button>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
              <Button 
                type="button" 
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
                className="w-full sm:w-auto text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {t('common.partner.cancel', 'Cancel')}
              </Button>
              <Button 
                type="submit" 
                className="w-full sm:w-auto bg-slate-900 dark:bg-slate-100 text-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? (editMode ? t('common.partner.updating', 'Updating...') : t('common.partner.creating', 'Creating...'))
                  : (editMode ? t('common.partner.updateAndLaunch', 'Update and Launch Challenge') : t('common.partner.createChallengeSubmit', 'Create Challenge'))}
              </Button>
            </div>
          </div>
        </form>
    </div>
  );
};