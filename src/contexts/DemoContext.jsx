import React, { createContext, useCallback, useContext, useState } from 'react';
import { createInitialDemoStore, DEMO_PARENTS } from '../demo/demoData';

const DemoContext = createContext(null);

export const DEMO_MODE_ENABLED = import.meta.env.VITE_ENABLE_DEMO_MODE !== 'false';

export function DemoProvider({ children }) {
  const [demoActive, setDemoActive] = useState(false);
  const [demoRole, setDemoRole] = useState(null); // 'admin' | 'parent' | null
  const [demoParentUid, setDemoParentUid] = useState(DEMO_PARENTS[0].uid);
  const [demoStore, setDemoStore] = useState(() => createInitialDemoStore());

  const enterAdminDemo = useCallback(() => {
    if (!DEMO_MODE_ENABLED) return;
    setDemoRole('admin');
    setDemoActive(true);
  }, []);

  const enterParentDemo = useCallback((parentUid = DEMO_PARENTS[0].uid) => {
    if (!DEMO_MODE_ENABLED) return;
    setDemoParentUid(parentUid);
    setDemoRole('parent');
    setDemoActive(true);
  }, []);

  const switchDemoParent = useCallback((parentUid) => {
    setDemoParentUid(parentUid);
  }, []);

  const exitDemoMode = useCallback(() => {
    setDemoActive(false);
    setDemoRole(null);
  }, []);

  const resetDemoData = useCallback(() => {
    setDemoStore(createInitialDemoStore());
  }, []);

  const currentDemoParent =
    demoStore.parents.find((p) => p.uid === demoParentUid) || demoStore.parents[0];

  const demoStats = {
    enrolledStudents: demoStore.students.filter((s) => s.status === 'Active').length,
    farighStudents: demoStore.students.filter((s) => s.status === 'Completed / Farigh').length,
    totalTeachers: demoStore.teachers.length,
    totalPrograms: demoStore.programs.filter((p) => p.isActive !== false).length
  };

  return (
    <DemoContext.Provider
      value={{
        demoEnabled: DEMO_MODE_ENABLED,
        demoActive,
        demoRole,
        demoParentUid,
        currentDemoParent,
        demoStore,
        setDemoStore,
        demoStats,
        enterAdminDemo,
        enterParentDemo,
        switchDemoParent,
        exitDemoMode,
        resetDemoData
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider');
  return ctx;
}
