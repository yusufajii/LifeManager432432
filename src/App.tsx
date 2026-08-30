import { useEffect, useState } from 'react';
import type { MainView, YearSelection, MonthSelection, DaySelection, DailyPayload } from '@/types';
import { fetchAllDates, fetchDateDetail, getDateKey } from '@/services/api';
import MainSidebar from '@/components/MainSidebar';
import YearSidebar from '@/components/YearSidebar';
import MonthSidebar from '@/components/MonthSidebar';
import DaySidebar from '@/components/DaySidebar';
import BlankPage from '@/components/BlankPage';
import YearView from '@/components/YearView';
import MonthView from '@/components/MonthView';
import DayView from '@/components/DayView';
import CaptureView from '@/components/CaptureView';
import MetricView from '@/components/MetricView';

export default function App() {
  const [mainView, setMainView] = useState<MainView>('daily');
  const [yearSel, setYearSel] = useState<YearSelection>('general');
  const [monthSel, setMonthSel] = useState<MonthSelection>('general');
  const [daySel, setDaySel] = useState<DaySelection>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [dateDetail, setDateDetail] = useState<DailyPayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [collapsedSidebars, setCollapsedSidebars] = useState({ year: false, month: false, day: false });

  useEffect(() => {
    fetchAllDates().then(setAvailableDates).catch((error) => setApiError(error instanceof Error ? error.message : 'Unable to load dates'));
  }, []);

  useEffect(() => {
    if (yearSel === 'general' || monthSel === 'general' || daySel === null) return;
    const date = getDateKey(yearSel, monthSel, daySel);
    setIsLoading(true);
    setDateDetail(null);
    setApiError(null);
    fetchDateDetail(date)
      .then((data) => {
        console.log('[APP] Date detail received:', data);
        console.log('[APP] Reflection received:', data?.aspects?.reflection);
        setDateDetail(data);
      })
      .catch((error) => {
        setApiError(error instanceof Error ? error.message : 'Unable to load this date');
      })
      .finally(() => setIsLoading(false));
  }, [yearSel, monthSel, daySel]);


  const isYearSpecific = yearSel !== 'general';
  const isMonthSpecific = monthSel !== 'general';
  const isDaySpecific = daySel !== null;

  const handleMainSelect = (view: MainView) => {
    setMainView(view);
  };

  const handleYearSelect = (year: YearSelection) => {
    setYearSel(year);
    setMonthSel('general');
    setDaySel(null);
  };

  const handleMonthSelect = (month: MonthSelection) => {
    setMonthSel(month);
    setDaySel(null);
  };

  const handleDaySelect = (day: DaySelection) => {
    setDaySel(day);
  };

  // ── Non-Daily main views ──
  if (mainView === 'goals') {
    return (
      <div className="flex h-screen overflow-hidden">
        <MainSidebar active={mainView} onSelect={handleMainSelect} />
        <BlankPage title="Goals" subtitle="Track and manage your life goals" />
      </div>
    );
  }

  if (mainView === 'insight') {
    return (
      <div className="flex h-screen overflow-hidden">
        <MainSidebar active={mainView} onSelect={handleMainSelect} />
        <BlankPage title="Insight" subtitle="Analytics and patterns from your daily records" />
      </div>
    );
  }

  if (mainView === 'metric') {
    return (
      <div className="flex h-screen overflow-hidden">
        <MainSidebar active={mainView} onSelect={handleMainSelect} />
        <MetricView />
      </div>
    );
  }

  if (mainView === 'capture') {
    return (
      <div className="flex h-screen overflow-hidden">
        <MainSidebar active={mainView} onSelect={handleMainSelect} />
        <CaptureView />
      </div>
    );
  }

  // ── Daily View ──
  const renderContent = () => {
    if (yearSel === 'general') {
      return <BlankPage title="Daily View" subtitle="Select a year to begin exploring" />;
    }

    if (monthSel === 'general') {
      return <YearView year={yearSel as number} />;
    }

    if (!isDaySpecific) {
      return <MonthView year={yearSel as number} month={monthSel as number} />;
    }

      return (
        <DayView
          payload={dateDetail}
          year={yearSel as number}
          month={monthSel as number}
          day={daySel as number}
          loading={isLoading}
          error={apiError}
        />
      );
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Main sidebar — always visible */}
      <MainSidebar active={mainView} onSelect={handleMainSelect} />

      {/* Year sidebar — visible when in Daily View */}
      <YearSidebar active={yearSel} onSelect={handleYearSelect} collapsed={collapsedSidebars.year} onToggle={() => setCollapsedSidebars(s => ({ ...s, year: !s.year }))} />

      {/* Month sidebar — only when a specific year is selected */}
      {isYearSpecific && (
        <MonthSidebar
          year={yearSel as number}
          active={monthSel}
          onSelect={handleMonthSelect}
          collapsed={collapsedSidebars.month}
          onToggle={() => setCollapsedSidebars(s => ({ ...s, month: !s.month }))}
        />
      )}

      {/* Day sidebar — only when a specific month is selected */}
      {isYearSpecific && isMonthSpecific && (
        <DaySidebar
          year={yearSel as number}
          month={monthSel as number}
          active={daySel}
          onSelect={handleDaySelect}
          availableDates={availableDates}
          collapsed={collapsedSidebars.day}
          onToggle={() => setCollapsedSidebars(s => ({ ...s, day: !s.day }))}
        />
      )}

      {/* Main content area */}
      {renderContent()}
    </div>
  );
}
