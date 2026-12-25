import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { parseDrop } from './aser/contract';
import { GuidedMissionHost } from './aser/GuidedMissionHost';
import { TopBar } from './components/layout/TopBar';
import { BottomNav } from './components/layout/BottomNav';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { AskTutorDrawer } from './components/ai/AskTutorDrawer';
import { MyPlanDrawer } from './components/ai/MyPlanDrawer';
import { HomeCockpit } from './pages/HomeCockpit';
import { ArchetypesLibrary } from './pages/ArchetypesLibrary';
import { ArchetypeStudio } from './pages/ArchetypeStudio';
import { RescuesPage } from './pages/RescuesPage';
import { MirrorExamsPage } from './pages/MirrorExamsPage';
import { SealedExamRunner } from './pages/SealedExamRunner';

export default function App() {
  const [tutorOpen, setTutorOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);

  if (parseDrop(window.location.search)) {
    return <GuidedMissionHost />;
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
        <OfflineIndicator />
        <TopBar
          onOpenTutor={() => {
            setPlanOpen(false);
            setTutorOpen(true);
          }}
          onOpenPlan={() => {
            setTutorOpen(false);
            setPlanOpen(true);
          }}
        />

        <main className="flex-1 pb-24 md:pb-10">
          <Routes>
            <Route path="/" element={<HomeCockpit />} />
            <Route path="/archetypes" element={<ArchetypesLibrary />} />
            <Route path="/archetype/:id" element={<ArchetypeStudio />} />
            <Route path="/rescues" element={<RescuesPage />} />
            <Route path="/exams" element={<MirrorExamsPage />} />
            <Route path="/exams/:examId" element={<SealedExamRunner />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <BottomNav />

        <AskTutorDrawer open={tutorOpen} onClose={() => setTutorOpen(false)} />
        <MyPlanDrawer open={planOpen} onClose={() => setPlanOpen(false)} />
      </div>
    </HashRouter>
  );
}
