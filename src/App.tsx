import { useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BarChart3,
  BellRing,
  CloudRain,
  FlaskConical,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CommunityLeaderboardView } from './components/CommunityLeaderboardView';
import { ConservationAssistantView } from './components/ConservationAssistantView';
import { CoverPageView } from './components/CoverPageView';
import { DashboardOverview } from './components/DashboardOverview';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LeakageReportingView } from './components/LeakageReportingView';
import { RainwaterPlannerView } from './components/RainwaterPlannerView';
import { SmartAlertsView } from './components/SmartAlertsView';
import { SupplyMonitoringView } from './components/SupplyMonitoringView';
import { UsageAnalyticsView } from './components/UsageAnalyticsView';
import { WaterQualityView } from './components/WaterQualityView';
import {
  DEMO_LEADERBOARD,
  DEMO_LEAKAGE_REPORTS,
  DEMO_WARD_ALERTS,
  NAV_LABELS,
  WARD_SUPPLY_ZONES,
} from './data/aquagridData';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
import {
  AquaPage,
  CitizenProfileDoc,
  Language,
  LeakageReportDoc,
  RainwaterPlanDoc,
  SeverityLevel,
  UsageLogDoc,
  WardAlertDoc,
  WardSupplyZone,
} from './types/aquagrid';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';

function AquaGridAppContent() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('aquagrid_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('aquagrid_theme_v2') !== 'light';
  });
  const [showCover, setShowCover] = useState<boolean>(true);
  const [activePage, setActivePage] = useState<AquaPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [disruptionActive, setDisruptionActive] = useState<boolean>(true);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  // Auth & Firestore state
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [firestoreReports, setFirestoreReports] = useState<LeakageReportDoc[]>([]);
  const [firestoreAlerts, setFirestoreAlerts] = useState<WardAlertDoc[]>([]);
  const [firestoreLeaderboard, setFirestoreLeaderboard] = useState<CitizenProfileDoc[]>([]);
  const [currentUserProfile, setCurrentUserProfile] = useState<CitizenProfileDoc | null>(null);
  const [usageLogs, setUsageLogs] = useState<UsageLogDoc[]>([]);
  const [rainwaterPlans, setRainwaterPlans] = useState<RainwaterPlanDoc[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('aquagrid_challenges') || '[]');
    } catch {
      return [];
    }
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('aquagrid_theme_v2', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('aquagrid_lang', lang);
  }, [lang]);

  // Google Maps quota listener
  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Firebase connection & Auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load public civic data (non-PII)
  useEffect(() => {
    let cancelled = false;
    async function loadPublicCollections() {
      try {
        const repSnap = await getDocs(
          query(collection(db, 'leakageReports'), orderBy('createdAt', 'desc'), limit(30))
        );
        if (!cancelled) {
          const rows: LeakageReportDoc[] = repSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              reporterUid: String(data.reporterUid || ''),
              reporterLabel: String(data.reporterLabel || 'Citizen'),
              ward: String(data.ward || ''),
              locality: String(data.locality || ''),
              issueType: (data.issueType as LeakageReportDoc['issueType']) || 'leakage',
              severity: (data.severity as SeverityLevel) || 'warning',
              description: String(data.description || ''),
              lat: Number(data.lat || 23.1686),
              lng: Number(data.lng || 79.9339),
              photoName: data.photoName ? String(data.photoName) : undefined,
              status: (data.status as LeakageReportDoc['status']) || 'reported',
              createdAtLabel: 'Live Firestore',
            };
          });
          setFirestoreReports(rows);
        }

        const alertSnap = await getDocs(
          query(collection(db, 'wardAlerts'), orderBy('createdAt', 'desc'), limit(20))
        );
        if (!cancelled) {
          const alertRows: WardAlertDoc[] = alertSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              titleEn: String(data.titleEn || ''),
              titleHi: String(data.titleHi || ''),
              ward: String(data.ward || ''),
              severity: (data.severity as SeverityLevel) || 'warning',
              category: (data.category as WardAlertDoc['category']) || 'maintenance',
              messageEn: String(data.messageEn || ''),
              messageHi: String(data.messageHi || ''),
              timestampLabel: 'Live Advisory',
            };
          });
          setFirestoreAlerts(alertRows);
        }

        const profSnap = await getDocs(
          query(collection(db, 'userProfiles'), orderBy('conservationScore', 'desc'), limit(25))
        );
        if (!cancelled) {
          const profRows: CitizenProfileDoc[] = profSnap.docs.map((d) => {
            const data = d.data();
            return {
              uid: d.id,
              displayName: String(data.displayName || 'Citizen'),
              ward: String(data.ward || 'Jabalpur'),
              conservationScore: Number(data.conservationScore || 0),
              waterSavedLiters: Number(data.waterSavedLiters || 0),
              badges: Array.isArray(data.badges) ? data.badges.map(String) : [],
            };
          });
          setFirestoreLeaderboard(profRows);
        }
      } catch (err) {
        console.warn('Public Firestore load info:', err);
      }
    }
    void loadPublicCollections();
    return () => {
      cancelled = true;
    };
  }, []);

  // Ensure signed-in user profile & load private logs
  useEffect(() => {
    if (!authReady || !user) {
      setCurrentUserProfile(null);
      setUsageLogs([]);
      setRainwaterPlans([]);
      return;
    }

    let cancelled = false;
    const uid = user.uid;

    async function syncUserWorkspace() {
      try {
        // 1. Private PII isolation doc
        const privRef = doc(db, 'users', uid, 'private', 'info');
        const privSnap = await getDoc(privRef);
        if (!privSnap.exists() && user?.emailVerified) {
          await setDoc(privRef, {
            uid,
            email: (user.email || 'citizen@jabalpur.local').slice(0, 160),
            role: 'citizen',
            createdAt: serverTimestamp(),
          });
        }

        // 2. Public leaderboard profile
        const pubRef = doc(db, 'userProfiles', uid);
        const pubSnap = await getDoc(pubRef);
        if (!pubSnap.exists() && user?.emailVerified) {
          const initialProfile = {
            uid,
            displayName: (user.displayName || 'Jabalpur Citizen').slice(0, 60),
            ward: 'Ward 14 · Shakti Nagar',
            conservationScore: 100,
            waterSavedLiters: 250,
            badges: ['RO Reuse Hero'],
            updatedAt: serverTimestamp(),
          };
          await setDoc(pubRef, initialProfile);
          if (!cancelled) {
            setCurrentUserProfile({
              uid,
              displayName: initialProfile.displayName,
              ward: initialProfile.ward,
              conservationScore: 100,
              waterSavedLiters: 250,
              badges: ['RO Reuse Hero'],
            });
          }
        } else if (pubSnap.exists() && !cancelled) {
          const d = pubSnap.data();
          setCurrentUserProfile({
            uid,
            displayName: String(d.displayName || 'Jabalpur Citizen'),
            ward: String(d.ward || 'Ward 14'),
            conservationScore: Number(d.conservationScore || 100),
            waterSavedLiters: Number(d.waterSavedLiters || 0),
            badges: Array.isArray(d.badges) ? d.badges.map(String) : [],
          });
        }

        // 3. Private usage logs
        const logsSnap = await getDocs(
          query(collection(db, 'usageLogs'), where('ownerUid', '==', uid), limit(30))
        );
        if (!cancelled) {
          setUsageLogs(
            logsSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerUid: uid,
                dateStr: String(data.dateStr || ''),
                litersUsed: Number(data.litersUsed || 0),
                householdSize: Number(data.householdSize || 4),
                ward: String(data.ward || ''),
              };
            })
          );
        }

        // 4. Private rainwater plans
        const rwhSnap = await getDocs(
          query(collection(db, 'rainwaterPlans'), where('ownerUid', '==', uid), limit(20))
        );
        if (!cancelled) {
          setRainwaterPlans(
            rwhSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerUid: uid,
                ward: String(data.ward || ''),
                roofAreaSqm: Number(data.roofAreaSqm || 0),
                estimatedAnnualLiters: Number(data.estimatedAnnualLiters || 0),
                estimatedCostInr: Number(data.estimatedCostInr || 0),
                annualSavingsInr: Number(data.annualSavingsInr || 0),
              };
            })
          );
        }
      } catch (err) {
        console.warn('User sync info:', err);
      }
    }

    void syncUserWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in cancelled.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  // Ward supply state responds dynamically to Normal vs Ramnagara Repair toggle
  const computedWards: WardSupplyZone[] = useMemo(() => {
    if (disruptionActive) return WARD_SUPPLY_ZONES;
    return WARD_SUPPLY_ZONES.map((w) =>
      w.sourcePlant === 'Ramnagara WTP'
        ? {
            ...w,
            status: 'available',
            availabilityPct: Math.min(96, w.availabilityPct + 42),
            pressureBar: 2.2,
            scheduleMorning: '05:45 – 07:30',
            scheduleEvening: '17:45 – 19:00',
          }
        : w
    );
  }, [disruptionActive]);

  const combinedReports = useMemo(
    () => [...firestoreReports, ...DEMO_LEAKAGE_REPORTS],
    [firestoreReports]
  );

  const combinedAlerts = useMemo(
    () => [...firestoreAlerts, ...DEMO_WARD_ALERTS],
    [firestoreAlerts]
  );

  const combinedLeaderboard = useMemo(() => {
    const merged = [...firestoreLeaderboard, ...DEMO_LEADERBOARD];
    const seen = new Set<string>();
    return merged
      .filter((p) => {
        if (seen.has(p.uid)) return false;
        seen.add(p.uid);
        return true;
      })
      .sort((a, b) => b.conservationScore - a.conservationScore);
  }, [firestoreLeaderboard]);

  // Firestore mutations
  const handleLogDailyUsage = async (payload: {
    litersUsed: number;
    householdSize: number;
    ward: string;
  }) => {
    if (!user) return;
    const dateStr = new Date().toISOString().slice(0, 10);
    const path = 'usageLogs';
    try {
      const ref = await addDoc(collection(db, path), {
        ownerUid: user.uid,
        dateStr,
        litersUsed: payload.litersUsed,
        householdSize: payload.householdSize,
        ward: payload.ward.slice(0, 60),
        createdAt: serverTimestamp(),
      });
      setUsageLogs((prev) => [
        {
          id: ref.id,
          ownerUid: user.uid,
          dateStr,
          litersUsed: payload.litersUsed,
          householdSize: payload.householdSize,
          ward: payload.ward,
        },
        ...prev,
      ]);

      // Bonus conservation points if <= 135 LPCD
      if (payload.litersUsed <= payload.householdSize * 135 && currentUserProfile) {
        const nextBadges = currentUserProfile.badges.includes('135 LPCD Champion')
          ? currentUserProfile.badges
          : [...currentUserProfile.badges, '135 LPCD Champion'].slice(0, 10);
        const nextScore = currentUserProfile.conservationScore + 25;
        await updateDoc(doc(db, 'userProfiles', user.uid), {
          conservationScore: nextScore,
          badges: nextBadges,
          updatedAt: serverTimestamp(),
        });
        setCurrentUserProfile({
          ...currentUserProfile,
          conservationScore: nextScore,
          badges: nextBadges,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleSubmitLeakageReport = async (payload: {
    ward: string;
    locality: string;
    issueType: 'leakage' | 'low_pressure' | 'contamination' | 'burst';
    severity: SeverityLevel;
    description: string;
    lat: number;
    lng: number;
    photoName?: string;
  }) => {
    if (!user) return;
    const path = 'leakageReports';
    try {
      const docPayload: Record<string, unknown> = {
        reporterUid: user.uid,
        reporterLabel: (user.displayName || 'Citizen').slice(0, 60),
        ward: payload.ward.slice(0, 60),
        locality: payload.locality.slice(0, 80),
        issueType: payload.issueType,
        severity: payload.severity,
        description: payload.description.slice(0, 500),
        lat: payload.lat,
        lng: payload.lng,
        status: 'reported',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.photoName) {
        docPayload.photoName = payload.photoName.slice(0, 120);
      }

      const ref = await addDoc(collection(db, path), docPayload);
      setFirestoreReports((prev) => [
        {
          id: ref.id,
          reporterUid: user.uid,
          reporterLabel: (user.displayName || 'Citizen').slice(0, 60),
          ward: payload.ward,
          locality: payload.locality,
          issueType: payload.issueType,
          severity: payload.severity,
          description: payload.description,
          lat: payload.lat,
          lng: payload.lng,
          photoName: payload.photoName,
          status: 'reported',
          createdAtLabel: 'Just now',
        },
        ...prev,
      ]);

      if (currentUserProfile) {
        const nextBadges = currentUserProfile.badges.includes('Leakage Spotter')
          ? currentUserProfile.badges
          : [...currentUserProfile.badges, 'Leakage Spotter'].slice(0, 10);
        const nextScore = currentUserProfile.conservationScore + 40;
        await updateDoc(doc(db, 'userProfiles', user.uid), {
          conservationScore: nextScore,
          badges: nextBadges,
          updatedAt: serverTimestamp(),
        });
        setCurrentUserProfile({
          ...currentUserProfile,
          conservationScore: nextScore,
          badges: nextBadges,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleSaveRainwaterPlan = async (payload: {
    ward: string;
    roofAreaSqm: number;
    estimatedAnnualLiters: number;
    estimatedCostInr: number;
    annualSavingsInr: number;
  }) => {
    if (!user) return;
    const path = 'rainwaterPlans';
    try {
      const ref = await addDoc(collection(db, path), {
        ownerUid: user.uid,
        ward: payload.ward.slice(0, 60),
        roofAreaSqm: payload.roofAreaSqm,
        estimatedAnnualLiters: payload.estimatedAnnualLiters,
        estimatedCostInr: payload.estimatedCostInr,
        annualSavingsInr: payload.annualSavingsInr,
        createdAt: serverTimestamp(),
      });
      setRainwaterPlans((prev) => [
        {
          id: ref.id,
          ownerUid: user.uid,
          ...payload,
        },
        ...prev,
      ]);

      if (currentUserProfile) {
        const nextBadges = currentUserProfile.badges.includes('Rainwater Pioneer')
          ? currentUserProfile.badges
          : [...currentUserProfile.badges, 'Rainwater Pioneer'].slice(0, 10);
        const nextScore = currentUserProfile.conservationScore + 50;
        await updateDoc(doc(db, 'userProfiles', user.uid), {
          conservationScore: nextScore,
          badges: nextBadges,
          updatedAt: serverTimestamp(),
        });
        setCurrentUserProfile({
          ...currentUserProfile,
          conservationScore: nextScore,
          badges: nextBadges,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleCompleteChallenge = async (
    challengeId: string,
    points: number,
    litersPerDay: number
  ) => {
    const nextCompleted = [...completedChallenges, challengeId];
    setCompletedChallenges(nextCompleted);
    localStorage.setItem('aquagrid_challenges', JSON.stringify(nextCompleted));

    if (user && currentUserProfile) {
      const path = `userProfiles/${user.uid}`;
      try {
        const nextScore = currentUserProfile.conservationScore + points;
        const nextSaved = currentUserProfile.waterSavedLiters + litersPerDay * 7;
        await updateDoc(doc(db, 'userProfiles', user.uid), {
          conservationScore: nextScore,
          waterSavedLiters: nextSaved,
          updatedAt: serverTimestamp(),
        });
        setCurrentUserProfile({
          ...currentUserProfile,
          conservationScore: nextScore,
          waterSavedLiters: nextSaved,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const handleAdminUpdateReport = async (
    reportId: string,
    status: 'reported' | 'dispatched' | 'resolved',
    severity: SeverityLevel
  ) => {
    const isDemo = reportId.startsWith('demo-');
    if (isDemo || user?.email !== ADMIN_BOOTSTRAP_EMAIL) {
      throw new Error(
        lang === 'en'
          ? `Persistent admin updates apply to live Firestore records when signed in as ${ADMIN_BOOTSTRAP_EMAIL}.`
          : `स्थायी प्रशासनिक बदलाव केवल लाइव Firestore रिकॉर्ड पर (${ADMIN_BOOTSTRAP_EMAIL}) लागू होते हैं।`
      );
    }
    const path = `leakageReports/${reportId}`;
    try {
      await updateDoc(doc(db, 'leakageReports', reportId), {
        status,
        severity,
        updatedAt: serverTimestamp(),
      });
      setFirestoreReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status, severity } : r))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAdminCreateAlert = async (payload: {
    titleEn: string;
    titleHi: string;
    ward: string;
    severity: SeverityLevel;
    category: 'shortage' | 'maintenance' | 'excess_usage' | 'emergency';
    messageEn: string;
    messageHi: string;
  }) => {
    const path = 'wardAlerts';
    try {
      const ref = await addDoc(collection(db, path), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      setFirestoreAlerts((prev) => [
        {
          id: ref.id,
          ...payload,
          timestampLabel: 'Just now',
        },
        ...prev,
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const navItems: Array<{ id: AquaPage; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', icon: LayoutDashboard },
    { id: 'supply', icon: MapPin },
    { id: 'analytics', icon: BarChart3 },
    { id: 'leakage', icon: Wrench },
    { id: 'assistant', icon: Sparkles },
    { id: 'rainwater', icon: CloudRain },
    { id: 'alerts', icon: BellRing },
    { id: 'quality', icon: FlaskConical },
    { id: 'community', icon: Trophy },
    { id: 'admin', icon: Shield },
  ];

  const selectPage = (page: AquaPage) => {
    setShowCover(false);
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  if (showCover) {
    return (
      <>
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <CoverPageView
          lang={lang}
          onChangeLang={setLang}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          wards={computedWards}
          openReportsCount={combinedReports.filter((r) => r.status !== 'resolved').length}
          onEnterApp={(targetPage) => {
            if (targetPage) setActivePage(targetPage);
            setShowCover(false);
          }}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-sky-50 via-cyan-50/70 to-sky-100/80 dark:from-[#031227] dark:via-[#072C59] dark:to-[#03162F] text-slate-900 dark:text-white flex flex-col overflow-x-hidden">
      <AmbientBackdrop variant="workspace" />

      {/* Google Maps Platform Tier-2 Quota Banner */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#041834]/85 backdrop-blur-md border-b border-sky-200/80 dark:border-sky-300/15 px-4 lg:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-sky-100 hover:bg-sky-100 dark:hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="#cover"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              setShowCover(true);
            }}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
          >
            <img
              src="/assets/aistudio/Designer_cb404efa.png"
              alt="AquaGrid icon"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shrink-0 bg-white border border-sky-200 dark:border-sky-300/30"
            />
            <span>{NAV_LABELS.brand[lang]}</span>
          </a>
        </div>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-sky-100/80">
          {(
            [
              ['dashboard', NAV_LABELS.dashboard[lang]],
              ['supply', NAV_LABELS.supply[lang]],
              ['analytics', NAV_LABELS.analytics[lang]],
              ['leakage', NAV_LABELS.leakage[lang]],
              ['assistant', NAV_LABELS.assistant[lang]],
            ] as const
          ).map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                selectPage(id);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-sky-700 dark:hover:text-sky-300 ${
                activePage === id
                  ? 'text-sky-700 dark:text-sky-300 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => selectPage('leakage')}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Report Leak' : 'रिसाव दर्ज करें'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'Sign In' : 'साइन इन'}
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Container */}
      <div className="relative z-10 flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar + Mobile Drawer */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-0 top-16 z-40 block' : 'hidden'
          } lg:static lg:block w-full lg:w-64 shrink-0 bg-white/85 dark:bg-[#041834]/80 backdrop-blur-md border-r border-sky-200/80 dark:border-sky-300/15 p-4 flex flex-col justify-between overflow-y-auto`}
        >
          <div className="space-y-6">
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCover(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap text-slate-700 dark:text-sky-100/80 hover:bg-sky-50 dark:hover:bg-white/10"
              >
                <Home className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                <span className="truncate">{lang === 'en' ? 'Cover Page' : 'मुखपृष्ठ'}</span>
              </button>
              {navItems.map(({ id, icon: Icon }) => {
                const active = activePage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectPage(id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap border ${
                      active
                        ? 'bg-sky-100/80 dark:bg-sky-400/15 text-sky-900 dark:text-sky-200 border-sky-300/60 dark:border-sky-300/30'
                        : 'border-transparent text-slate-700 dark:text-sky-100/80 hover:bg-sky-50 dark:hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{NAV_LABELS[id][lang]}</span>
                  </button>
                );
              })}
            </nav>

            {/* Workspace Controls: Language & Dark Mode */}
            <div className="pt-4 border-t border-sky-200/80 dark:border-sky-300/15 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-sky-200/70 mb-1.5">
                  {lang === 'en' ? 'Language' : 'भाषा'}
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 bg-sky-100/70 dark:bg-[#031227]/80 border border-sky-200/60 dark:border-sky-300/15 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      lang === 'en'
                        ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-sky-200/75'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('hi')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      lang === 'hi'
                        ? 'bg-white dark:bg-sky-500/25 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-sky-200/75'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-sky-200 dark:border-sky-300/20 bg-white/70 dark:bg-white/5 text-xs font-medium text-slate-700 dark:text-sky-100 hover:bg-sky-50 dark:hover:bg-white/10 transition-colors"
              >
                <span>{darkMode ? (lang === 'en' ? 'Daylight Aqua' : 'लाइट मोड') : lang === 'en' ? 'Deep Ocean' : 'ओशन मोड'}</span>
                {darkMode ? <Sun className="w-3.5 h-3.5 text-sky-300" /> : <Moon className="w-3.5 h-3.5 text-sky-700" />}
              </button>
            </div>
          </div>

          {/* Account Box */}
          <div className="pt-4 mt-6 border-t border-sky-200/80 dark:border-sky-300/15 space-y-2 text-xs">
            {user ? (
              <div className="space-y-2">
                <div className="font-medium text-slate-900 dark:text-white truncate">
                  {user.displayName || 'Citizen'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-sky-200/70 truncate">
                  {user.email}
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="w-full py-1.5 px-3 rounded-lg border border-sky-200 dark:border-sky-300/25 text-slate-700 dark:text-sky-100 hover:bg-sky-50 dark:hover:bg-white/10"
                >
                  {lang === 'en' ? 'Sign Out' : 'साइन आउट'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 dark:text-sky-200/70 leading-relaxed">
                  {lang === 'en'
                    ? 'Sign in with Google to save logs, rainwater plans, and leakage tickets.'
                    : 'लॉग व शिकायतें सहेजने के लिए Google से साइन इन करें।'}
                </p>
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors"
                >
                  {lang === 'en' ? 'Google Sign In' : 'Google साइन इन'}
                </button>
              </div>
            )}
            {authError && <p className="text-[11px] text-red-600 dark:text-red-300">{authError}</p>}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-8">
          {activePage === 'dashboard' && (
            <DashboardOverview
              lang={lang}
              wards={computedWards}
              reports={combinedReports}
              alerts={combinedAlerts}
              profile={currentUserProfile}
              onNavigate={selectPage}
            />
          )}

          {activePage === 'supply' && (
            <SupplyMonitoringView
              lang={lang}
              wards={computedWards}
              reports={combinedReports}
              disruptionActive={disruptionActive}
              onToggleDisruption={setDisruptionActive}
            />
          )}

          {activePage === 'analytics' && (
            <UsageAnalyticsView
              lang={lang}
              user={user}
              usageLogs={usageLogs}
              onLogDailyUsage={handleLogDailyUsage}
              onRequireSignIn={() => void handleSignIn()}
            />
          )}

          {activePage === 'leakage' && (
            <LeakageReportingView
              lang={lang}
              user={user}
              wards={computedWards}
              reports={combinedReports}
              onSubmitReport={handleSubmitLeakageReport}
              onRequireSignIn={() => void handleSignIn()}
            />
          )}

          {activePage === 'assistant' && (
            <ConservationAssistantView
              lang={lang}
              user={user}
              profile={currentUserProfile}
              completedChallengeIds={completedChallenges}
              onCompleteChallenge={handleCompleteChallenge}
              onRequireSignIn={() => void handleSignIn()}
            />
          )}

          {activePage === 'rainwater' && (
            <RainwaterPlannerView
              lang={lang}
              user={user}
              savedPlans={rainwaterPlans}
              onSavePlan={handleSaveRainwaterPlan}
              onRequireSignIn={() => void handleSignIn()}
            />
          )}

          {activePage === 'alerts' && (
            <SmartAlertsView lang={lang} alerts={combinedAlerts} />
          )}

          {activePage === 'quality' && <WaterQualityView lang={lang} />}

          {activePage === 'community' && (
            <CommunityLeaderboardView
              lang={lang}
              leaderboard={combinedLeaderboard}
              currentUserProfile={currentUserProfile}
            />
          )}

          {activePage === 'admin' && (
            <AdminDashboardView
              lang={lang}
              user={user}
              wards={computedWards}
              reports={combinedReports}
              leaderboardCount={combinedLeaderboard.length}
              onUpdateReportStatus={handleAdminUpdateReport}
              onCreateAlert={handleAdminCreateAlert}
            />
          )}

          {/* Quiet Footer */}
          <footer className="pt-6 border-t border-sky-200/80 dark:border-sky-300/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-sky-200/70">
            <div className="flex items-center gap-2">
              <img
                src="/assets/aistudio/Designer_cb404efa.png"
                alt="AquaGrid icon"
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded object-cover shrink-0 bg-white border border-sky-200 dark:border-sky-300/30"
              />
              <span>
                {lang === 'en'
                  ? 'AquaGrid Jabalpur · Sample municipal data & simulated advisories'
                  : 'एक्वाग्रिड जबलपुर · नमूना व सिम्युलेटेड नगर डेटा'}
              </span>
            </div>
            <span>
              {lang === 'en' ? 'English / हिन्दी Bilingual Prototype' : 'द्विभाषी प्रोटोटाइप'}
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} region="IN">
        <AquaGridAppContent />
      </APIProvider>
    </ErrorBoundary>
  );
}
