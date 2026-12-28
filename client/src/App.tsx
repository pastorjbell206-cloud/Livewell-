import PageTracker from "@/components/PageTracker";
import WebVitalsBeacon from "@/components/WebVitalsBeacon";
import DownloadGiftHost from "@/components/DownloadGiftHost";
import ClientErrorReporter from "@/components/ClientErrorReporter";
import ScrollToTopOnNavigate from "@/components/ScrollToTopOnNavigate";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { useBrowserLocation } from "wouter/use-browser-location";
import { Suspense, lazy, startTransition, useCallback, useEffect, useState } from "react";

// The toaster is only ever fed by the admin pages (toast() calls live there),
// so it loads lazily: sonner and next-themes leave the initial graph every
// reader downloads. No root TooltipProvider: nothing outside the admin
// sidebar renders a tooltip, and the sidebar mounts its own provider.
const Toaster = lazy(() =>
  import("@/components/ui/sonner").then((m) => ({ default: m.Toaster }))
);
import { trackReturnReaderOnce } from "@/lib/telemetry";
import { useStandalone } from "@/lib/install";
import { RETURN_EVENT, readReturn } from "@/lib/trackReturn";
import { DISRUPTION, JUSTICE } from "./lib/prophetic";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ToastContainer } from "./components/ToastContainer";
import Home from "./pages/Home";
const Writing = lazy(() => import("./pages/Writing"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const Books = lazy(() => import("./pages/Books"));
const BookReviews = lazy(() => import("./pages/BookReviews"));
const BookReviewPage = lazy(() => import("./pages/BookReviewPage"));
const BookDetail = lazy(() => import("./pages/BookDetail"));
const AloneInACrowdedChurchThankYou = lazy(() => import("./pages/books/AloneInACrowdedChurchThankYou"));
const PropheticJustice101ThankYou = lazy(() => import("./pages/books/PropheticJustice101ThankYou"));
const MarriageInMinistryThankYou = lazy(() => import("./pages/books/MarriageInMinistryThankYou"));
const TheLonelinessOfThePastorThankYou = lazy(() => import("./pages/books/TheLonelinessOfThePastorThankYou"));
const HeavenIsNotYourRewardThankYou = lazy(() => import("./pages/books/HeavenIsNotYourRewardThankYou"));
const BabylonThankYou = lazy(() => import("./pages/books/BabylonThankYou"));
const BornAgainFromAtheismThankYou = lazy(() => import("./pages/books/BornAgainFromAtheismThankYou"));
const FaithAfterDeconstructionThankYou = lazy(() => import("./pages/books/FaithAfterDeconstructionThankYou"));
const HowToReadTheBibleThankYou = lazy(() => import("./pages/books/HowToReadTheBibleThankYou"));
const WhyNotWhatThankYou = lazy(() => import("./pages/books/WhyNotWhatThankYou"));
const TheGodWhoIsNotNiceThankYou = lazy(() => import("./pages/books/TheGodWhoIsNotNiceThankYou"));
const TheScandalOfTheCrossThankYou = lazy(() => import("./pages/books/TheScandalOfTheCrossThankYou"));
const PrayerInTheDarkThankYou = lazy(() => import("./pages/books/PrayerInTheDarkThankYou"));
const BeTrueToYourselfThankYou = lazy(() => import("./pages/books/BeTrueToYourselfThankYou"));
const RuleOfLifeThankYou = lazy(() => import("./pages/books/RuleOfLifeThankYou"));
const OrdinaryHolinessThankYou = lazy(() => import("./pages/books/OrdinaryHolinessThankYou"));
const CovenantThankYou = lazy(() => import("./pages/books/CovenantThankYou"));
const HealWellThankYou = lazy(() => import("./pages/books/HealWellThankYou"));
const TheBodyYouLeftThankYou = lazy(() => import("./pages/books/TheBodyYouLeftThankYou"));
const SermonOnTheMountAsPoliticsThankYou = lazy(() => import("./pages/books/SermonOnTheMountAsPoliticsThankYou"));
const WhatBelongsToThePoorThankYou = lazy(() => import("./pages/books/WhatBelongsToThePoorThankYou"));
const WhenGodBlessAmerica = lazy(() => import("./pages/WhenGodBlessAmerica"));
const EndOfChristianAmerica = lazy(() => import("./pages/EndOfChristianAmerica"));
// An ebook held back (2026-11-18): seven wait for corrected files, sixteen older ones are off for now.
const HeldEbook = lazy(() => import("./pages/HeldEbook"));
const Believe = lazy(() => import("./pages/Believe"));
const DeconstructionOfFaith = lazy(() => import("./pages/DeconstructionOfFaith"));
const BlindSpots = lazy(() => import("./pages/BlindSpots"));
const BlindSpotsKit = lazy(() => import("./pages/BlindSpotsKit"));
const BlindSpotsKitSample = lazy(() => import("./pages/BlindSpotsKitSample"));
const TheReliabilityOfScripture = lazy(() => import("./pages/TheReliabilityOfScripture"));
const BibleAndHomosexuality = lazy(() => import("./pages/BibleAndHomosexuality"));
const BibleAndTransgenderIdentity = lazy(() => import("./pages/BibleAndTransgenderIdentity"));
const RaisingBelievers = lazy(() => import("./pages/RaisingBelievers"));
const IsCriticalRaceTheoryBiblical = lazy(() => import("./pages/IsCriticalRaceTheoryBiblical"));
const ConsiderTheBirdsThankYou = lazy(() => import("./pages/ConsiderTheBirdsThankYou"));
const WhereYourTreasureIsThankYou = lazy(() => import("./pages/WhereYourTreasureIsThankYou"));
const About = lazy(() => import("./pages/About"));

const Resources = lazy(() => import("./pages/Resources"));
const Downloads = lazy(() => import("./pages/Downloads"));
const ContextLibrary = lazy(() => import("./pages/resources/ContextLibrary"));
const CreedsLibrary = lazy(() => import("./pages/resources/CreedsLibrary"));
const CreedDocument = lazy(() => import("./pages/resources/CreedDocument"));
const ContextGuide = lazy(() => import("./pages/resources/ContextGuide"));
const ContextWorld = lazy(() => import("./pages/resources/ContextWorld"));
const StudyGuide = lazy(() => import("./pages/studyguides/StudyGuide"));
const StudyGuideCatalog = lazy(() => import("./pages/studyguides/StudyGuideCatalog"));
const SkepticTrack = lazy(() => import("./pages/SkepticTrack"));
const HardIssuesSeries = lazy(() => import("./pages/HardIssuesSeries"));
const RoadMap = lazy(() => import("./pages/RoadMap"));
const Diagnostic = lazy(() => import("./pages/Diagnostic"));
const SearchPage = lazy(() => import("./pages/Search"));
const TheologyQuiz = lazy(() => import("./pages/TheologyQuiz"));
const TopicPathway = lazy(() => import("./pages/TopicPathway"));
const EmailSignup = lazy(() => import("./pages/EmailSignup"));
const WhichLens = lazy(() => import("./pages/tools/WhichLens"));
const TestTheCase = lazy(() => import("./pages/tools/TestTheCase"));
const GroupGuide = lazy(() => import("./pages/GroupGuide"));
const Wisdom = lazy(() => import("./pages/Wisdom"));
const WisdomTopic = lazy(() => import("./pages/WisdomTopic"));
const HowTos = lazy(() => import("./pages/HowTos"));
const HowToArticle = lazy(() => import("./pages/HowToArticle"));
const LifeIndex = lazy(() => import("./pages/life/LifeIndex"));
const LifeDomain = lazy(() => import("./pages/life/LifeDomain"));
const WholeLifeAssessment = lazy(() => import("./pages/life/WholeLifeAssessment"));
const Help = lazy(() => import("./pages/Help"));
const CarePlan = lazy(() => import("./pages/plans/CarePlan"));
const PlansIndex = lazy(() => import("./pages/plans/PlansIndex"));
const CarePage = lazy(() => import("./pages/help/CarePage"));
const StartHereQuiz = lazy(() => import("./pages/StartHereQuiz"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Accessibility = lazy(() => import("./pages/Accessibility"));
const Terms = lazy(() => import("./pages/Terms"));
const ToolsHub = lazy(() => import("./pages/ToolsHub"));
const Everything = lazy(() => import("./pages/Everything"));
const Study = lazy(() => import("./pages/Study"));
const VerseFinder = lazy(() => import("./pages/tools/VerseFinder"));
const PrayerGenerator = lazy(() => import("./pages/tools/PrayerGenerator"));
const BibleStudy = lazy(() => import("./pages/tools/BibleStudy"));
const MarriageAssessment = lazy(() => import("./pages/tools/MarriageAssessment"));
const FinancialHealth = lazy(() => import("./pages/tools/FinancialHealth"));
const ParentingGuide = lazy(() => import("./pages/tools/ParentingGuide"));
const ParentingVerses = lazy(() => import("./pages/tools/ParentingVerses"));
const Family = lazy(() => import("./pages/Family"));
const FamilyCatechism = lazy(() => import("./pages/FamilyCatechism"));
const FamilyDevotions = lazy(() => import("./pages/FamilyDevotions"));
const FamilyReadingPlans = lazy(() => import("./pages/FamilyReadingPlans"));
const FamilyTonight = lazy(() => import("./pages/family/Tonight"));
const FamilyDevotionPage = lazy(() => import("./pages/family/DevotionPage"));
const TheologyMethodology = lazy(() => import("./pages/TheologyMethodology"));
const TheologyDoctrine = lazy(() => import("./pages/TheologyDoctrine"));
const PassageContext = lazy(() => import("./pages/tools/PassageContext"));
const TheologyHistory = lazy(() => import("./pages/TheologyHistory"));
const HistoryEssay = lazy(() => import("./pages/history/HistoryEssay"));
const HistoryPeople = lazy(() => import("./pages/history/HistoryPeople"));
const TheologyCompare = lazy(() => import("./pages/TheologyCompare"));
const TheologyGlossary = lazy(() => import("./pages/TheologyGlossary"));
const TheologyCreeds = lazy(() => import("./pages/TheologyCreeds"));
const TheologyDiagnostic = lazy(() => import("./pages/TheologyDiagnostic"));
const TheologyQuestions = lazy(() => import("./pages/TheologyQuestions"));
const TheologyTraditions = lazy(() => import("./pages/TheologyTraditions"));
const TheologyReadingTheBible = lazy(() => import("./pages/TheologyReadingTheBible"));
const PreviewHome = lazy(() => import("./pages/PreviewHome"));
const ExploreBible = lazy(() => import("./pages/explore/ExploreBible"));
const ExploreTheology = lazy(() => import("./pages/explore/ExploreTheology"));
const ExploreHistory = lazy(() => import("./pages/explore/ExploreHistory"));
const ExploreApologetics = lazy(() => import("./pages/explore/ExploreApologetics"));
const ExploreCulture = lazy(() => import("./pages/explore/ExploreCulture"));
const ExploreQuestions = lazy(() => import("./pages/explore/ExploreQuestions"));
const ExploreLiving = lazy(() => import("./pages/explore/ExploreLiving"));
const ExploreChurch = lazy(() => import("./pages/explore/ExploreChurch"));
const PreviewDiscipline = lazy(() => import("./pages/preview/PreviewDiscipline"));
const TheologySearch = lazy(() => import("./pages/TheologySearch"));
const PropheticConsistency = lazy(() => import("./pages/prophetic/PropheticConsistency"));
// Church history James kept: the injustice timeline and the witnesses.
const PropheticTimeline = lazy(() => import("./pages/prophetic/PropheticTimeline"));
const PropheticWitnesses = lazy(() => import("./pages/prophetic/PropheticWitnesses"));
const NationHub = lazy(() => import("./pages/nation/NationHub"));
const NationEssay = lazy(() => import("./pages/nation/NationEssay"));
const NationScorecard = lazy(() => import("./pages/nation/NationScorecard"));
const NationPolicy = lazy(() => import("./pages/nation/NationPolicy"));
const EmotionalHealth = lazy(() => import("./pages/tools/EmotionalHealth"));
const SavedItems = lazy(() => import("./pages/tools/SavedItems"));
const ScriptureMemory = lazy(() => import("./pages/tools/ScriptureMemory"));
const ConflictGuide = lazy(() => import("./pages/tools/ConflictGuide"));
const LifeAudit = lazy(() => import("./pages/tools/LifeAudit"));
const DeepBibleCompanion = lazy(() => import("./pages/tools/DeepBibleCompanion"));
const FamilyDevotionBuilder = lazy(() => import("./pages/tools/FamilyDevotionBuilder"));
const RuleOfLife = lazy(() => import("./pages/tools/RuleOfLife"));
const BibleOnTopic = lazy(() => import("./pages/tools/BibleOnTopic"));
const WisdomFinder = lazy(() => import("./pages/tools/WisdomFinder"));
const WisdomBooks = lazy(() => import("./pages/tools/WisdomBooks"));
const PrayPsalms = lazy(() => import("./pages/tools/PrayPsalms"));
const WorryJournal = lazy(() => import("./pages/tools/WorryJournal"));
const PrayerPlanner = lazy(() => import("./pages/tools/PrayerPlanner"));
const ConnectionPlanner = lazy(() => import("./pages/tools/ConnectionPlanner"));
const MyLibrary = lazy(() => import("./pages/MyLibrary"));
const ParentTeenConversation = lazy(() => import("./pages/tools/ParentTeenConversation"));
const SpiritualGifts = lazy(() => import("./pages/tools/SpiritualGifts"));
const Proverbs31 = lazy(() => import("./pages/tools/Proverbs31"));
const BibleReference = lazy(() => import("./pages/tools/BibleReference"));
const ToolsGlossary = lazy(() => import("./pages/tools/TheologyGlossary"));
const QuoteLibrary = lazy(() => import("./pages/tools/QuoteLibrary"));
const Speaking = lazy(() => import("./pages/Speaking"));
const Contact = lazy(() => import("./pages/Contact"));
const Connect = lazy(() => import("./pages/Connect"));
const AppInstall = lazy(() => import("./pages/AppInstall"));
const Support = lazy(() => import("./pages/Support"));
const SupportThanks = lazy(() => import("./pages/SupportThanks"));
const DownloadThanks = lazy(() => import("./pages/DownloadThanks"));
const StudyBible = lazy(() => import("./pages/StudyBible"));
const StudyBibleStory = lazy(() => import("./pages/StudyBibleStory"));
const StudyBibleDoctrines = lazy(() => import("./pages/StudyBibleDoctrines"));
const StudyBibleGuides = lazy(() => import("./pages/StudyBibleGuides"));
const StudyBibleYear = lazy(() => import("./pages/StudyBibleYear"));
const BiblePlans = lazy(() => import("./pages/BiblePlans"));
const StudyBibleSearch = lazy(() => import("./pages/StudyBibleSearch"));
const HowToStudy = lazy(() => import("./pages/HowToStudy"));
const BibleTimeline = lazy(() => import("./pages/bible-explore/BibleTimeline"));
const BibleAtlas = lazy(() => import("./pages/bible-explore/BibleAtlas"));
const BibleWords = lazy(() => import("./pages/bible-explore/BibleWords"));
const BibleHardPassages = lazy(() => import("./pages/bible-explore/BibleHardPassages"));
const BooksAtAGlance = lazy(() => import("./pages/bible-explore/BooksAtAGlance"));
const KeyChapters = lazy(() => import("./pages/bible-explore/KeyChapters"));
const BibleThemes = lazy(() => import("./pages/bible-explore/BibleThemes"));
const StudyWord = lazy(() => import("./pages/bible-explore/StudyWord"));
const FollowVerse = lazy(() => import("./pages/bible-explore/FollowVerse"));
// Tracks: a few numbered sessions in order, each using a page the site already has (lib/tracks.ts).
const Tracks = lazy(() => import("./pages/tracks/Tracks"));
const Track = lazy(() => import("./pages/tracks/Track"));
const TrackSession = lazy(() => import("./pages/tracks/TrackSession"));
const TrackLeader = lazy(() => import("./pages/tracks/TrackLeader"));
const TrackPrint = lazy(() => import("./pages/tracks/TrackPrint"));
// The Academy: programs of tracks in order, the reader's record, and certificates (lib/academy.ts).
const Academy = lazy(() => import("./pages/academy/Academy"));
const AcademyProgram = lazy(() => import("./pages/academy/AcademyProgram"));
const AcademyLearned = lazy(() => import("./pages/academy/AcademyLearned"));
const AcademyCertificate = lazy(() => import("./pages/academy/AcademyCertificate"));
const ExplorerMap = lazy(() => import("./pages/explorer/ExplorerMap"));
const ExplorerStop = lazy(() => import("./pages/explorer/ExplorerStop"));
const ExplorerFilm = lazy(() => import("./pages/explorer/ExplorerFilm"));
const RemakeWatch = lazy(() => import("./pages/explorer/RemakeWatch"));
const ExplorerTravels = lazy(() => import("./pages/explorer/ExplorerTravels"));
const ExplorerAbraham = lazy(() => import("./pages/explorer/ExplorerAbraham"));
const BibleFilms = lazy(() => import("./pages/explorer/BibleFilms"));
const Answers = lazy(() => import("./pages/Answers"));
const AnswerPage = lazy(() => import("./pages/AnswerPage"));
// The apologetics library (lib/questions): pending until James reads it, so
// it is in no menu yet (siteCatalog.ts) and its pages say noindex.
const QuestionsRoom = lazy(() => import("./pages/questions/QuestionsRoom"));
// /tiktok: the page the TikTok profile links to (pages/TikTok.tsx).
const TikTok = lazy(() => import("./pages/TikTok"));
const QuestionsClaims = lazy(() => import("./pages/questions/QuestionsClaims"));
const QuestionsArea = lazy(() => import("./pages/questions/QuestionsArea"));
const QuestionPiece = lazy(() => import("./pages/questions/QuestionPiece"));
const Skeptics = lazy(() => import("./pages/Skeptics"));
const Topics = lazy(() => import("./pages/Topics"));
const Start = lazy(() => import("./pages/Start"));
const Topic = lazy(() => import("./pages/Topic"));
const Assessments = lazy(() => import("./pages/Assessments"));
const FaqWhyArePeopleLeavingChurchRedirect = redirectTo("/answers/done-with-church-but-not-jesus");
const FaqWhatIsDeconstructionRedirect = redirectTo("/answers/what-happens-after-deconstruction");
const FaqIsBibleHistoricallyAccurateRedirect = redirectTo("/answers/why-would-anyone-trust-the-bible");
const FaqWhatDenominationShouldIJoinRedirect = redirectTo("/theology/traditions");
const FaqDoesGodExistRedirect = redirectTo("/answers/does-god-actually-exist");
const FaqWhatDoChristiansBelieveAboutHellRedirect = redirectTo("/answers/is-hell-forever-or-does-it-end");
const FaqCatholicVsProtestantRedirect = redirectTo("/theology/traditions");
const FaqWhatIsReligiousTraumaRedirect = redirectTo("/help/church-hurt");
const FaqWhyDoYoungPeopleLeaveChurchRedirect = redirectTo("/answers/when-your-teenager-says-they-dont-believe");
const FaqCanScienceAndFaithCoexistRedirect = redirectTo("/answers/do-i-have-to-choose-between-faith-and-science");
const CatholicVsProtestant = lazy(() => import("./pages/comparisons/CatholicVsProtestant"));
const CalvinismVsArminianism = lazy(() => import("./pages/comparisons/CalvinismVsArminianism"));
const BaptistVsMethodist = lazy(() => import("./pages/comparisons/BaptistVsMethodist"));
const EvangelicalVsMainline = lazy(() => import("./pages/comparisons/EvangelicalVsMainline"));
const OrthodoxVsCatholic = lazy(() => import("./pages/comparisons/OrthodoxVsCatholic"));
const LiturgicalVsContemporary = lazy(() => import("./pages/comparisons/LiturgicalVsContemporary"));
const ReadingPathDetail = lazy(() =>
  import("./pages/ReadingPathDetail").then((m) => ({ default: m.ReadingPathDetail }))
);

const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminPosts = lazy(() => import("./pages/AdminPosts"));
const AdminPostEditor = lazy(() => import("./pages/AdminPostEditor"));
const AdminResources = lazy(() => import("./pages/AdminResources"));
const AdminResourceEditor = lazy(() => import("./pages/AdminResourceEditor"));
const AdminBooks = lazy(() => import("./pages/AdminBooks"));
const AdminBookEditor = lazy(() => import("./pages/AdminBookEditor"));
const AdminAbout = lazy(() => import("./pages/AdminAbout"));
const AdminSettings = lazy(() => import("./pages/AdminSettings"));
const AdminSubscribers = lazy(() => import("./pages/AdminSubscribers"));
const AdminContentSync = lazy(() => import("./pages/AdminContentSync"));
const AdminPublishContent = lazy(() => import("./pages/AdminPublishContent"));
const AdminCommerce = lazy(() => import("./pages/AdminCommerce"));
const AdminSetupNavigation = lazy(() => import("./pages/AdminSetupNavigation"));
const AdminDeduplicate = lazy(() => import("./pages/AdminDeduplicate"));
const AdminLoadDrafts = lazy(() => import("./pages/AdminLoadDrafts"));
const AdminImportSubstack = lazy(() => import("./pages/AdminImportSubstack"));
const NotificationsAdmin = lazy(() =>
  import("./pages/admin/NotificationsAdmin").then((m) => ({ default: m.NotificationsAdmin }))
);
const ModerationAdmin = lazy(() =>
  import("./pages/admin/ModerationAdmin").then((m) => ({ default: m.ModerationAdmin }))
);

function ArticlesRedirect() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/writing", { replace: true }); }, [navigate]);
  return null;
}

/**
 * The disciple-making tools are bound for the discipleship app; the free-book
 * reader and the wide paid shelf closed when James reduced the catalog to
 * the three books he wrote by hand. Server-side 301s in vercel.json cover
 * crawlers and direct hits; these cover in-app navigation to old links.
 * (The old pastors' addresses stay on this site: see ToResourcesRedirect.)
 */
function ToToolsRedirect() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/tools", { replace: true }); }, [navigate]);
  return null;
}
function ToBooksRedirect() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/books", { replace: true }); }, [navigate]);
  return null;
}
function ToStartRedirect() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/start", { replace: true }); }, [navigate]);
  return null;
}
function ToChurchHistoryRedirect() {
  const [, navigate] = useLocation();
  useEffect(() => { navigate("/theology/history", { replace: true }); }, [navigate]);
  return null;
}

/**
 * Folded pages (the simplified site James approved on 2026-10-12). Each stub
 * makes the same one-hop move as its permanent redirect in vercel.json, so
 * in-app links, `pnpm dev`, and the route smoke test behave like production.
 * The page components stay in the repo: a page comes back by pointing its
 * route at its component again and removing its vercel.json rule.
 */
function redirectTo(to: string) {
  return function Redirect() {
    const [, navigate] = useLocation();
    useEffect(() => {
      // Carry the visitor's query along when the target has none of its own
      // (an old /library?q=… link searches the essays at /writing?q=…).
      navigate(to.includes("?") ? to : to + window.location.search, { replace: true });
    }, [navigate]);
    return null;
  };
}
const ToWritingRedirect = redirectTo("/writing");
const ToFaithAndPowerRedirect = redirectTo("/writing?section=faith-and-power");
const ToAfterChristendomRedirect = redirectTo("/writing?section=after-christendom");
const ToStudyRedirect = redirectTo("/study");
const ToStoryRedirect = redirectTo("/study/bible/story");
const ToGuidesRedirect = redirectTo("/study/bible/guides");
const ToDoctrinesRedirect = redirectTo("/study/bible/doctrines");
const ToAnswersRedirect = redirectTo("/answers");
const ToSubscribeRedirect = redirectTo("/subscribe");
// Every ebook is free (James, 2026-11-18): old sales and thank-you addresses land on the free ebooks.
const ToDownloadsRedirect = redirectTo("/downloads");
// RENAMED-BOOKS:CONSTS:START (written by scripts/sync-book-names.mjs from client/src/data/book-names.json)
const RenamedBook0Redirect = redirectTo("/books/a-higher-allegiance");
const RenamedBook1Redirect = redirectTo("/books/blind-spots");
const RenamedBook2Redirect = redirectTo("/books/why-believe");
// RENAMED-BOOKS:CONSTS:END
const ToWhyBelieveRedirect = redirectTo("/books/why-believe");
const ToSpeakingRedirect = redirectTo("/speaking");
const ToLamentRedirect = redirectTo("/studyguides/lament");
const ToStudyguidesRedirect = redirectTo("/studyguides");
// The no-decision cleanup (U06, 2026-10-26): the pre-elevation family and
// marriage hubs, and the six crisis landings that duplicated a Find Help page.
const ToFamilyRedirect = redirectTo("/family");
const ToHelpMarriageRedirect = redirectTo("/help/marriage");
const ToHelpGriefRedirect = redirectTo("/help/grief");
const ToHelpDoubtRedirect = redirectTo("/help/doubt");
const ToHelpParentingRedirect = redirectTo("/help/parenting");
const ToHelpDeconstructingRedirect = redirectTo("/help/deconstructing");
const ToAboutRedirect = redirectTo("/about");
// James, 2026-11-18: one short address for his bios, landing on "Find James".
const ToConnectRedirect = redirectTo("/connect");
const ToHelpChurchHurtRedirect = redirectTo("/help/church-hurt");
// James, 2026-11-17: the Pastors Connection Network stays outside this site,
// so the old pastors' addresses land on this site's own pages, and the
// membership and author pages are down.
const ToHelpPastorsRedirect = redirectTo("/help/pastors");
const ToResourcesRedirect = redirectTo("/resources");
// The unlinked streak page folds into My Library, which shows the same
// progress; the leftover author page folds into About (2026-11-17).
const ToMyLibraryRedirect = redirectTo("/my-library");

function PageFallback() {
  return (
    <div
      role="status"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bone)",
      }}
    >
      {/* Nav-band silhouette so the header's place holds while a route loads */}
      <div
        aria-hidden
        style={{
          height: "58px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          background: "rgba(245,240,230,0.97)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <span style={{ fontFamily: "var(--F)", fontSize: "20px", color: "var(--ink)" }}>LiveWell</span>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          textAlign: "center",
          padding: "var(--s-4)",
        }}
      >
      <p
        style={{
          fontFamily: "var(--F)",
          fontSize: "26px",
          fontWeight: 400,
          letterSpacing: "-0.01em",
          color: "var(--ink)",
          margin: 0,
        }}
      >
        One moment.
      </p>
      <p
        style={{
          fontFamily: "var(--B)",
          fontSize: "14px",
          color: "var(--ink-muted)",
          margin: 0,
        }}
      >
        Loading the page…
      </p>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/marriage" component={ToHelpMarriageRedirect} />
        <Route path="/life/assessment" component={WholeLifeAssessment} />
        <Route path="/life/:slug" component={LifeDomain} />
        <Route path="/life" component={LifeIndex} />
        <Route path="/exile" component={ToAfterChristendomRedirect} />
        <Route path="/parenting" component={ToFamilyRedirect} />
        <Route path="/family/catechism" component={FamilyCatechism} />
        <Route path="/family/tonight" component={FamilyTonight} />
        <Route path="/family/devotions/:id" component={FamilyDevotionPage} />
        <Route path="/family/devotions" component={FamilyDevotions} />
        <Route path="/family/reading-plans" component={FamilyReadingPlans} />
        <Route path="/family" component={Family} />
        <Route path="/theology/passage" component={PassageContext} />
        <Route path="/theology/history/people" component={HistoryPeople} />
        <Route path="/theology/history/:slug" component={HistoryEssay} />
        <Route path="/theology/history" component={TheologyHistory} />
        <Route path="/framework" component={ToWritingRedirect} />
        <Route path="/theology/biblical" component={ToStoryRedirect} />
        <Route path="/theology/compare" component={TheologyCompare} />
        <Route path="/theology/glossary" component={TheologyGlossary} />
        <Route path="/theology/creeds" component={TheologyCreeds} />
        <Route path="/theology/hermeneutics" component={ToGuidesRedirect} />
        <Route path="/theology/which-view" component={TheologyDiagnostic} />
        <Route path="/theology/questions" component={TheologyQuestions} />
        <Route path="/theology/traditions" component={TheologyTraditions} />
        <Route path="/theology/reading-the-bible" component={TheologyReadingTheBible} />
        <Route path="/preview/home" component={PreviewHome} />
        <Route path="/preview/explore/:discipline" component={PreviewDiscipline} />
        <Route path="/theology/search" component={TheologySearch} />
        <Route path="/theology/paths" component={ToStudyRedirect} />
        <Route path="/disruption/posture" component={ToFaithAndPowerRedirect} />
        <Route path="/disruption/consistency"><PropheticConsistency config={DISRUPTION} /></Route>
        <Route path="/disruption/glossary" component={ToFaithAndPowerRedirect} />
        <Route path="/disruption/questions" component={ToFaithAndPowerRedirect} />
        <Route path="/disruption/witnesses"><PropheticWitnesses config={DISRUPTION} /></Route>
        <Route path="/disruption/topic/:slug" component={ToFaithAndPowerRedirect} />
        <Route path="/disruption" component={ToFaithAndPowerRedirect} />
        <Route path="/justice/posture" component={ToWritingRedirect} />
        <Route path="/justice/glossary" component={ToWritingRedirect} />
        <Route path="/justice/witnesses"><PropheticWitnesses config={JUSTICE} /></Route>
        <Route path="/justice/timeline" component={PropheticTimeline} />
        <Route path="/nation/state-of-the-american-church"><NationEssay slug="state-of-the-american-church" /></Route>
        <Route path="/nation/christian-nation"><NationEssay slug="christian-nation" /></Route>
        <Route path="/nation/theocracy"><NationEssay slug="theocracy" /></Route>
        <Route path="/nation/empire"><NationEssay slug="empire" /></Route>
        <Route path="/nation/which-party"><NationEssay slug="which-party" /></Route>
        <Route path="/nation/render"><NationEssay slug="render" /></Route>
        <Route path="/nation/christian-nationalism"><NationEssay slug="christian-nationalism" /></Route>
        <Route path="/nation/nationalism-history"><NationEssay slug="nationalism-history" /></Route>
        <Route path="/nation/power-and-church"><NationEssay slug="power-and-church" /></Route>
        <Route path="/nation/progressive-captivity"><NationEssay slug="progressive-captivity" /></Route>
        <Route path="/nation/compassion-and-coercion"><NationEssay slug="compassion-and-coercion" /></Route>
        <Route path="/lament" component={ToLamentRedirect} />
        <Route path="/nation/scorecard"><NationScorecard /></Route>
        <Route path="/nation/policy"><NationPolicy /></Route>
        <Route path="/nation"><NationHub /></Route>
        {/* Keyed by slug so each instrument remounts fresh — saved progress
            restores from that slug's own storage, never another's. */}
        <Route path="/justice/topic/:slug" component={ToWritingRedirect} />
        <Route path="/justice" component={ToWritingRedirect} />
        <Route path="/theology/how-to-use" component={TheologyMethodology} />
        <Route path="/theology/doctrine/:slug" component={TheologyDoctrine} />
        <Route path="/theology" component={ToStudyRedirect} />
        <Route path="/doubt" component={ToAnswersRedirect} />
        <Route path="/help" component={Help} />
        <Route path="/help/:slug">{(p) => <CarePage key={p.slug} />}</Route>
        <Route path="/plans" component={PlansIndex} />
        <Route path="/plans/:slug">{(p) => <CarePlan key={p.slug} />}</Route>
        {/* /start is the road for someone new (pages/Start.tsx); the Find Your Path quiz moved one step in. */}
        <Route path="/start" component={Start} />
        <Route path="/start/quiz" component={StartHereQuiz} />
        <Route path="/start-here" component={ToStartRedirect} />
        {/* Retired sections: 301'd in vercel.json, mirrored here for in-app links */}
        <Route path="/leadership/*?" component={ToResourcesRedirect} />
        <Route path="/pastors" component={ToResourcesRedirect} />
        <Route path="/for-leaders" component={ToResourcesRedirect} />
        <Route path="/the-pastoral-angle" component={ToResourcesRedirect} />
        <Route path="/pastors-resource-wall" component={ToResourcesRedirect} />
        <Route path="/table/*?" component={ToToolsRedirect} />
        <Route path="/discipleship" component={ToToolsRedirect} />
        <Route path="/disciple-making" component={ToToolsRedirect} />
        <Route path="/tools/sermon-outline" component={ToToolsRedirect} />
        <Route path="/tools/pastor-burnout" component={ToToolsRedirect} />
        <Route path="/tools/church-health" component={ToToolsRedirect} />
        <Route path="/tools/discipleship-table" component={ToToolsRedirect} />
        <Route path="/read/*?" component={ToBooksRedirect} />
        <Route path="/book-bundles" component={ToBooksRedirect} />
        <Route path="/consider-the-birds" component={HeldEbook} />
        <Route path="/where-your-treasure-is" component={HeldEbook} />
        <Route path="/alone-in-a-crowded-church" component={HeldEbook} />
        <Route path="/covenant" component={HeldEbook} />
        <Route path="/babylon" component={HeldEbook} />
        <Route path="/how-to-read-the-bible" component={HeldEbook} />
        <Route path="/be-true-to-yourself" component={HeldEbook} />
        <Route path="/what-belongs-to-the-poor" component={HeldEbook} />
        <Route path="/rule-of-life" component={HeldEbook} />
        <Route path="/why-not-what" component={HeldEbook} />
        <Route path="/sermon-on-the-mount-as-politics" component={HeldEbook} />
        <Route path="/prophetic-justice-101" component={HeldEbook} />
        <Route path="/marriage-in-ministry" component={HeldEbook} />
        <Route path="/the-loneliness-of-the-pastor" component={HeldEbook} />
        <Route path="/healwell" component={HeldEbook} />
        <Route path="/born-again-from-atheism" component={HeldEbook} />
        <Route path="/the-god-who-is-not-nice" component={HeldEbook} />
        <Route path="/faith-after-deconstruction" component={HeldEbook} />
        <Route path="/ordinary-holiness" component={HeldEbook} />
        <Route path="/the-scandal-of-the-cross" component={HeldEbook} />
        <Route path="/heaven-is-not-your-reward" component={HeldEbook} />
        <Route path="/prayer-in-the-dark" component={HeldEbook} />
        <Route path="/the-body-you-left" component={HeldEbook} />
        <Route path="/for-families" component={ToFamilyRedirect} />
        <Route path="/pillars" component={ToWritingRedirect} />
        <Route path="/living-well" component={ToWritingRedirect} />
        <Route path="/map" component={ToWritingRedirect} />
        <Route path="/theology/explorer" component={ToDoctrinesRedirect} />
        <Route path="/capture-by-the-right" component={ToFaithAndPowerRedirect} />
        <Route path="/capture-by-the-left" component={ToFaithAndPowerRedirect} />
        <Route path="/reading-scripture-past-our-politics" component={ToFaithAndPowerRedirect} />
        <Route path="/after-christendom" component={ToAfterChristendomRedirect} />
        <Route path="/for-pastors" component={ToResourcesRedirect} />
        {/* No membership (James, 2026-11-17): the page is down; vercel.json 301s it too. */}
        <Route path="/membership" component={ToSubscribeRedirect} />
        <Route path="/membership/success" component={ToSubscribeRedirect} />
        <Route path="/wisdom" component={Wisdom} />
        <Route path="/wisdom/:id" component={WisdomTopic} />
        <Route path="/how-tos" component={HowTos} />
        <Route path="/how-tos/:slug" component={HowToArticle} />
        <Route path="/study-guides" component={ToStudyguidesRedirect} />
        <Route path="/studyguides" component={StudyGuideCatalog} />
        <Route path="/studyguides/:slug" component={StudyGuide} />
        <Route path="/writing" component={Writing} />
        <Route path="/writing/:slug" component={ArticleDetail} />
        <Route path="/group-guide/:slug" component={GroupGuide} />
        <Route path="/articles" component={ArticlesRedirect} />
        <Route path="/reading-paths" component={ToWritingRedirect} />
        <Route path="/reading-paths/:slug" component={ReadingPathDetail} />
        <Route path="/pathways" component={ToWritingRedirect} />
        {/* The discipleship pathway dead-ended on retired essays; /start is the road now (vercel.json 301). */}
        <Route path="/pathways/discipleship" component={ToStartRedirect} />
        <Route path="/pathways/:slug" component={TopicPathway} />
        <Route path="/subscribe" component={EmailSignup} />
        <Route path="/tiktok" component={TikTok} />
        <Route path="/authors/:slug" component={ToAboutRedirect} />
        <Route path="/article-collections" component={ToWritingRedirect} />
        <Route path="/resources/hard-issues-series" component={HardIssuesSeries} />
        <Route path="/resources/context/world/:id" component={ContextWorld} />
        <Route path="/resources/context/:slug" component={ContextGuide} />
        <Route path="/resources/context" component={ContextLibrary} />
        <Route path="/resources/creeds/:slug" component={CreedDocument} />
        <Route path="/resources/creeds" component={CreedsLibrary} />
        <Route path="/resources" component={Resources} />
        <Route path="/downloads/thanks" component={DownloadThanks} />
        <Route path="/downloads" component={Downloads} />
        <Route path="/books" component={Books} />
        <Route path="/books/reviews/:slug" component={BookReviewPage} />
        <Route path="/books/reviews" component={BookReviews} />
        <Route path="/books/when-god-bless-america/thank-you" component={RenamedBook0Redirect} />
        <Route path="/books/a-higher-allegiance" component={WhenGodBlessAmerica} />
        <Route path="/books/the-end-of-christian-america" component={EndOfChristianAmerica} />
        <Route path="/books/believe/thank-you" component={ToWhyBelieveRedirect} />
        <Route path="/books/why-believe" component={Believe} />
        <Route path="/books/deconstruction-of-faith/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/deconstruction-of-faith" component={DeconstructionOfFaith} />
        <Route path="/books/raising-believers" component={RaisingBelievers} />
        <Route path="/books/raising-believers/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/the-monster-in-the-mirror/thank-you" component={RenamedBook1Redirect} />
        <Route path="/books/blind-spots" component={BlindSpots} />
        <Route path="/books/blind-spots-kit/sample" component={BlindSpotsKitSample} />
        <Route path="/books/blind-spots-kit" component={BlindSpotsKit} />
        <Route path="/books/the-reliability-of-scripture/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/the-reliability-of-scripture" component={TheReliabilityOfScripture} />
        <Route path="/books/bible-and-homosexuality/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/bible-and-homosexuality" component={BibleAndHomosexuality} />
        <Route path="/books/bible-and-transgender-identity/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/bible-and-transgender-identity" component={BibleAndTransgenderIdentity} />
        <Route path="/books/critical-race-theory-biblical/thank-you" component={ToDownloadsRedirect} />
        <Route path="/books/critical-race-theory-biblical" component={IsCriticalRaceTheoryBiblical} />
        {/* RENAMED-BOOKS:ROUTES:START (written by scripts/sync-book-names.mjs) */}
        <Route path="/books/when-god-bless-america" component={RenamedBook0Redirect} />
        <Route path="/books/the-monster-in-the-mirror" component={RenamedBook1Redirect} />
        <Route path="/books/believe" component={RenamedBook2Redirect} />
        {/* RENAMED-BOOKS:ROUTES:END */}
        <Route path="/books/:slug" component={BookDetail} />
        {/* Old thank-you pages. The twenty-three held ebooks keep their paid download for past buyers. */}
        <Route path="/consider-the-birds/thank-you" component={ConsiderTheBirdsThankYou} />
        <Route path="/where-your-treasure-is/thank-you" component={WhereYourTreasureIsThankYou} />
        <Route path="/alone-in-a-crowded-church/thank-you" component={AloneInACrowdedChurchThankYou} />
        <Route path="/covenant/thank-you" component={CovenantThankYou} />
        <Route path="/babylon/thank-you" component={BabylonThankYou} />
        <Route path="/how-to-read-the-bible/thank-you" component={HowToReadTheBibleThankYou} />
        <Route path="/be-true-to-yourself/thank-you" component={BeTrueToYourselfThankYou} />
        <Route path="/what-belongs-to-the-poor/thank-you" component={WhatBelongsToThePoorThankYou} />
        <Route path="/rule-of-life/thank-you" component={RuleOfLifeThankYou} />
        <Route path="/why-not-what/thank-you" component={WhyNotWhatThankYou} />
        <Route path="/sermon-series" component={ToStudyRedirect} />
        <Route path="/sermon-on-the-mount-as-politics/thank-you" component={SermonOnTheMountAsPoliticsThankYou} />
        <Route path="/prophetic-justice-101/thank-you" component={PropheticJustice101ThankYou} />
        <Route path="/marriage-in-ministry/thank-you" component={MarriageInMinistryThankYou} />
        <Route path="/the-loneliness-of-the-pastor/thank-you" component={TheLonelinessOfThePastorThankYou} />
        <Route path="/healwell/thank-you" component={HealWellThankYou} />
        <Route path="/born-again-from-atheism/thank-you" component={BornAgainFromAtheismThankYou} />
        <Route path="/the-god-who-is-not-nice/thank-you" component={TheGodWhoIsNotNiceThankYou} />
        <Route path="/faith-after-deconstruction/thank-you" component={FaithAfterDeconstructionThankYou} />
        <Route path="/ordinary-holiness/thank-you" component={OrdinaryHolinessThankYou} />
        <Route path="/the-scandal-of-the-cross/thank-you" component={TheScandalOfTheCrossThankYou} />
        <Route path="/heaven-is-not-your-reward/thank-you" component={HeavenIsNotYourRewardThankYou} />
        <Route path="/prayer-in-the-dark/thank-you" component={PrayerInTheDarkThankYou} />
        <Route path="/the-body-you-left/thank-you" component={TheBodyYouLeftThankYou} />
        <Route path="/substack" component={ToSubscribeRedirect} />
        <Route path="/about" component={About} />
        <Route path="/speaking" component={Speaking} />
        <Route path="/contact" component={Contact} />
        <Route path="/search" component={SearchPage} />
        <Route path="/tools/theology-quiz" component={TheologyQuiz} />
        <Route path="/tools/which-lens" component={WhichLens} />
        <Route path="/tools/test-the-case" component={TestTheCase} />
        {/* Legacy alias; vercel.json 301s /quiz to /tools/theology-quiz */}
        <Route path="/quiz" component={TheologyQuiz} />
        <Route path="/skeptic-track" component={SkepticTrack} />
        <Route path="/roadmap" component={RoadMap} />
        <Route path="/explore" component={Everything} />
        <Route path="/explore/bible" component={ExploreBible} />
        <Route path="/explore/theology" component={ExploreTheology} />
        <Route path="/explore/history" component={ExploreHistory} />
        <Route path="/explore/apologetics" component={ExploreApologetics} />
        <Route path="/explore/culture" component={ExploreCulture} />
        <Route path="/explore/questions" component={ExploreQuestions} />
        <Route path="/explore/living" component={ExploreLiving} />
        <Route path="/explore/church" component={ExploreChurch} />
        <Route path="/library" component={ToWritingRedirect} />
        <Route path="/diagnostic" component={Diagnostic} />
        <Route path="/study/plans" component={BiblePlans} />
        <Route path="/study/bible/story/:act" component={StudyBibleStory} />
        <Route path="/study/bible/story" component={StudyBibleStory} />
        <Route path="/study/bible/doctrines/:id" component={StudyBibleDoctrines} />
        <Route path="/study/bible/doctrines" component={StudyBibleDoctrines} />
        <Route path="/study/bible/guides/whole-story-2027" component={StudyBibleYear} />
        <Route path="/study/bible/guides/:id" component={StudyBibleGuides} />
        <Route path="/study/bible/guides" component={StudyBibleGuides} />
        <Route path="/study/bible/search" component={StudyBibleSearch} />
        <Route path="/study/bible/:book/:chapter" component={StudyBible} />
        <Route path="/study/bible/:book" component={StudyBible} />
        <Route path="/study/bible" component={StudyBible} />
        <Route path="/study/how-to-study" component={HowToStudy} />
        {/* The book pages, explored across the whole Bible (scripts/lib/bible-explore.mjs). */}
        <Route path="/study/timeline" component={BibleTimeline} />
        <Route path="/study/atlas" component={BibleAtlas} />
        <Route path="/study/words" component={BibleWords} />
        <Route path="/study/hard-passages" component={BibleHardPassages} />
        <Route path="/study/books-at-a-glance" component={BooksAtAGlance} />
        <Route path="/study/key-chapters" component={KeyChapters} />
        <Route path="/study/themes" component={BibleThemes} />
        {/* The Study Bible's own words and links (scripts/lib/bible-study.mjs). A word's own page is noindex and not in the sitemap. */}
        <Route path="/study/word/:strong" component={StudyWord} />
        <Route path="/study/word" component={StudyWord} />
        <Route path="/study/cross-references" component={FollowVerse} />
        <Route path="/academy" component={Academy} />
        {/* The reader's record and a certificate, before a program's own address. */}
        <Route path="/academy/learned" component={AcademyLearned} />
        <Route path="/academy/certificate/:kind/:slug" component={AcademyCertificate} />
        <Route path="/academy/:program" component={AcademyProgram} />
        <Route path="/tracks" component={Tracks} />
        <Route path="/tracks/:slug" component={Track} />
        {/* A track's leader's guide and the whole track to print, before a session number. */}
        <Route path="/tracks/:slug/leader" component={TrackLeader} />
        <Route path="/tracks/:slug/print" component={TrackPrint} />
        <Route path="/tracks/:slug/:n" component={TrackSession} />
        <Route path="/study/films/watch/:slug" component={RemakeWatch} />
        <Route path="/study/films" component={BibleFilms} />
        <Route path="/study/explorer/watch/:slug" component={ExplorerFilm} />
        <Route path="/study/explorer/pauls-travels" component={ExplorerTravels} />
        <Route path="/study/explorer/abrahams-road" component={ExplorerAbraham} />
        <Route path="/study/explorer/:slug" component={ExplorerStop} />
        <Route path="/study/explorer" component={ExplorerMap} />
        <Route path="/study" component={Study} />
        <Route path="/tools" component={ToolsHub} />
        <Route path="/tools/verse-finder" component={VerseFinder} />
        <Route path="/tools/prayer-generator" component={PrayerGenerator} />
        <Route path="/tools/bible-study" component={BibleStudy} />
        <Route path="/tools/parenting-verses" component={ParentingVerses} />
        <Route path="/tools/marriage-assessment" component={MarriageAssessment} />
        <Route path="/tools/financial-health" component={FinancialHealth} />
        <Route path="/tools/parenting-guide" component={ParentingGuide} />
        <Route path="/tools/emotional-health" component={EmotionalHealth} />
        <Route path="/tools/saved" component={SavedItems} />
        <Route path="/tools/scripture-memory" component={ScriptureMemory} />
        <Route path="/tools/conflict-guide" component={ConflictGuide} />
        <Route path="/tools/life-audit" component={LifeAudit} />
        <Route path="/tools/deep-bible" component={DeepBibleCompanion} />
        <Route path="/tools/family-devotions" component={FamilyDevotionBuilder} />
        <Route path="/tools/rule-of-life" component={RuleOfLife} />
        <Route path="/tools/bible-on" component={BibleOnTopic} />
        <Route path="/tools/wisdom-finder" component={WisdomFinder} />
        <Route path="/tools/wisdom-books" component={WisdomBooks} />
        <Route path="/tools/pray-the-psalms" component={PrayPsalms} />
        <Route path="/tools/worry-journal" component={WorryJournal} />
        <Route path="/tools/prayer-planner" component={PrayerPlanner} />
        <Route path="/tools/connection-planner" component={ConnectionPlanner} />
        <Route path="/my-library" component={MyLibrary} />
        <Route path="/tools/parent-teen-conversation" component={ParentTeenConversation} />
        <Route path="/tools/spiritual-gifts" component={SpiritualGifts} />
        <Route path="/tools/proverbs-31" component={Proverbs31} />
        <Route path="/tools/bible-says" component={BibleReference} />
        <Route path="/tools/quotes" component={QuoteLibrary} />
        <Route path="/tools/glossary" component={ToolsGlossary} />
        <Route path="/work-with-james" component={ToSpeakingRedirect} />
        <Route path="/connect" component={Connect} />
        <Route path="/app" component={AppInstall} />
        {/* Support this work: built and held until James opens it (lib/giving.json; docs/work/elite/giving.md). */}
        <Route path="/support" component={Support} />
        <Route path="/support/thanks" component={SupportThanks} />
        <Route path="/james" component={ToConnectRedirect} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/accessibility" component={Accessibility} />
        <Route path="/terms" component={Terms} />
        <Route path="/pastoral-burnout" component={ToHelpPastorsRedirect} />
        <Route path="/faith-crisis" component={ToHelpDoubtRedirect} />
        <Route path="/marriage-crisis" component={ToHelpMarriageRedirect} />
        <Route path="/grief" component={ToHelpGriefRedirect} />
        <Route path="/parenting-help" component={ToHelpParentingRedirect} />
        <Route path="/deconstruction" component={ToHelpDeconstructingRedirect} />
        <Route path="/church-history" component={ToChurchHistoryRedirect} />
        <Route path="/historic-faith" component={ToStudyRedirect} />
        <Route path="/answers/:slug" component={AnswerPage} />
        <Route path="/answers" component={Answers} />
        <Route path="/questions/claims" component={QuestionsClaims} />
        <Route path="/questions/:area/:slug" component={QuestionPiece} />
        <Route path="/questions/:area" component={QuestionsArea} />
        <Route path="/questions" component={QuestionsRoom} />
        <Route path="/skeptics" component={Skeptics} />
        <Route path="/topics/:slug" component={Topic} />
        <Route path="/topics" component={Topics} />
        <Route path="/assessments" component={Assessments} />
        <Route path="/church-hurt" component={ToHelpChurchHurtRedirect} />
        <Route path="/honest-questions" component={ToAnswersRedirect} />
        <Route path="/compare/catholic-vs-protestant" component={CatholicVsProtestant} />
        <Route path="/compare/calvinism-vs-arminianism" component={CalvinismVsArminianism} />
        <Route path="/compare/baptist-vs-methodist" component={BaptistVsMethodist} />
        <Route path="/compare/evangelical-vs-mainline" component={EvangelicalVsMainline} />
        <Route path="/compare/orthodox-vs-catholic" component={OrthodoxVsCatholic} />
        <Route path="/compare/liturgical-vs-contemporary" component={LiturgicalVsContemporary} />
        <Route path="/post-christian" component={ToAfterChristendomRedirect} />
        <Route path="/faq" component={ToAnswersRedirect} />
        <Route path="/faq/why-are-people-leaving-church" component={FaqWhyArePeopleLeavingChurchRedirect} />
        <Route path="/faq/what-is-deconstruction" component={FaqWhatIsDeconstructionRedirect} />
        <Route path="/faq/is-the-bible-historically-accurate" component={FaqIsBibleHistoricallyAccurateRedirect} />
        <Route path="/faq/what-denomination-should-i-join" component={FaqWhatDenominationShouldIJoinRedirect} />
        <Route path="/faq/does-god-exist" component={FaqDoesGodExistRedirect} />
        <Route path="/faq/what-do-christians-believe-about-hell" component={FaqWhatDoChristiansBelieveAboutHellRedirect} />
        <Route path="/faq/catholic-vs-protestant" component={FaqCatholicVsProtestantRedirect} />
        <Route path="/faq/what-is-religious-trauma" component={FaqWhatIsReligiousTraumaRedirect} />
        <Route path="/faq/why-do-young-people-leave-church" component={FaqWhyDoYoungPeopleLeaveChurchRedirect} />
        <Route path="/faq/can-science-and-faith-coexist" component={FaqCanScienceAndFaithCoexistRedirect} />
        <Route path="/dashboard" component={ToMyLibraryRedirect} />
<Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin"><ProtectedRoute component={AdminDashboard} requireAdmin /></Route>
        <Route path="/admin/posts"><ProtectedRoute component={AdminPosts} requireAdmin /></Route>
        <Route path="/admin/posts/new"><ProtectedRoute component={AdminPostEditor} requireAdmin /></Route>
        <Route path="/admin/posts/:id/edit"><ProtectedRoute component={AdminPostEditor} requireAdmin /></Route>
        <Route path="/admin/resources"><ProtectedRoute component={AdminResources} requireAdmin /></Route>
        <Route path="/admin/resources/new"><ProtectedRoute component={AdminResourceEditor} requireAdmin /></Route>
        <Route path="/admin/resources/:id/edit"><ProtectedRoute component={AdminResourceEditor} requireAdmin /></Route>
        <Route path="/admin/books"><ProtectedRoute component={AdminBooks} requireAdmin /></Route>
        <Route path="/admin/books/new"><ProtectedRoute component={AdminBookEditor} requireAdmin /></Route>
        <Route path="/admin/books/:id/edit"><ProtectedRoute component={AdminBookEditor} requireAdmin /></Route>
        <Route path="/admin/about"><ProtectedRoute component={AdminAbout} requireAdmin /></Route>
        <Route path="/admin/settings"><ProtectedRoute component={AdminSettings} requireAdmin /></Route>
        <Route path="/admin/subscribers"><ProtectedRoute component={AdminSubscribers} requireAdmin /></Route>
        <Route path="/admin/sync"><ProtectedRoute component={AdminContentSync} requireAdmin /></Route>
        <Route path="/admin/publish-content"><ProtectedRoute component={AdminPublishContent} requireAdmin /></Route>
        <Route path="/admin/commerce"><ProtectedRoute component={AdminCommerce} requireAdmin /></Route>
        <Route path="/admin/setup-navigation"><ProtectedRoute component={AdminSetupNavigation} requireAdmin /></Route>
        <Route path="/admin/deduplicate"><ProtectedRoute component={AdminDeduplicate} requireAdmin /></Route>
        <Route path="/admin/load-drafts"><ProtectedRoute component={AdminLoadDrafts} requireAdmin /></Route>
        <Route path="/admin/import-substack"><ProtectedRoute component={AdminImportSubstack} requireAdmin /></Route>
        <Route path="/admin/moderation"><ProtectedRoute component={ModerationAdmin} requireAdmin /></Route>
        <Route path="/admin/notifications"><ProtectedRoute component={NotificationsAdmin} requireAdmin /></Route>
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

/**
 * wouter location hook with navigations wrapped in startTransition: React
 * keeps the current page on screen while the next route's lazy chunk loads,
 * instead of unmounting to the Suspense fallback between pages.
 */
function useTransitionLocation(): ReturnType<typeof useBrowserLocation> {
  const [location, navigate] = useBrowserLocation();
  const navigateInTransition = useCallback(
    (to: string, opts?: { replace?: boolean; state?: unknown }) => {
      startTransition(() => {
        navigate(to, opts);
      });
    },
    [navigate]
  );
  return [location, navigateInTransition as typeof navigate];
}

// The bar at the foot of a phone when LiveWell is opened from its icon. Its
// own chunk, fetched only then (components/AppBar.tsx).
const AppBar = lazy(() => import("./components/AppBar"));

function StandaloneBar() {
  const standalone = useStandalone();
  const [location] = useLocation();
  if (!standalone || location.startsWith("/admin")) return null;
  return (
    <Suspense fallback={null}>
      <AppBar />
    </Suspense>
  );
}

// "Back to session 3 of 12", on the page a track's session sent the reader
// to. Its own chunk, fetched only once a session has set a way back
// (lib/trackReturn.ts), and fixed in a corner so no page's content moves.
const TrackReturnBar = lazy(() => import("./components/TrackReturnBar"));

function TrackReturnSlot() {
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const check = () => {
      if (readReturn()) setWanted(true);
    };
    check();
    window.addEventListener(RETURN_EVENT, check);
    return () => window.removeEventListener(RETURN_EVENT, check);
  }, []);
  if (!wanted) return null;
  return (
    <Suspense fallback={null}>
      <TrackReturnBar />
    </Suspense>
  );
}

function App() {
  // Depth telemetry (board rec #17 / Next-Ten #4): count returning readers once
  // per load. Best-effort, no PII, no cookie — forwards to Vercel Analytics.
  useEffect(() => {
    trackReturnReaderOnce();
  }, []);
  return (
    <ErrorBoundary>
      {/*
        Dark mode is intentionally not `switchable` for now. The site-wide dark
        palette is unfinished — many section heroes mix theme-flipping tokens
        (--ink / --bone) with non-flipping ones (--charcoal / --charcoal-fg),
        so under html.dark their text renders invisible (dark-on-dark or
        light-on-light). Until those heroes are standardized on the correct
        pairing, dark mode stays off: every visitor gets light mode, the Footer
        toggle is hidden (toggleTheme is undefined when not switchable), and any
        visitor whose localStorage still says "dark" is reset to light.
      */}
      <ThemeProvider defaultTheme="light">
        <ToastProvider>
          <Suspense fallback={null}>
            <Toaster />
          </Suspense>
          <ToastContainer />
          <WouterRouter hook={useTransitionLocation}>
            {/* A new page starts at its top; Back, Forward and #part links are left alone. */}
            <ScrollToTopOnNavigate />
            <PageTracker />
            <WebVitalsBeacon />
            <ClientErrorReporter />
            {/* Before the page in the document, so a keyboard reaches the way back first. */}
            <TrackReturnSlot />
            <Router />
            <DownloadGiftHost />
            <StandaloneBar />
          </WouterRouter>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
