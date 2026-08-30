import {
  Heart, Moon, Droplet, Sun, Footprints, Activity,
  Sparkles, Thermometer, Eye, Pill,
} from 'lucide-react';
import type { DailyPayload } from '@/types';

interface HealthAspectProps {
  data: DailyPayload['aspects']['health'];
}

export default function HealthAspect({ data }: HealthAspectProps) {
  const { metrics, visual } = data;

  const sleepHours = calcSleepHours(metrics.sleep_start_time, metrics.sleep_end_time);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="font-sans text-3xl font-400 text-ink-50">Health</h3>
          <p className="text-xs text-ink-400 mt-1 tracking-wide">
            {metrics.health_overview}
          </p>
        </div>
      </div>

      {/* Sleep & Vitals Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Sleep */}
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400 mb-4">
            <Moon size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Sleep</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-sans text-3xl text-accent">{sleepHours}h</span>
            <span className="text-sm text-ink-400">{metrics.sleep_activity_label}</span>
          </div>
          <div className="flex gap-6 mt-3 text-xs">
            <div>
              <span className="text-ink-500">Start </span>
              <span className="font-sans text-ink-200">{metrics.sleep_start_time}</span>
            </div>
            <div>
              <span className="text-ink-500">End </span>
              <span className="font-sans text-ink-200">{metrics.sleep_end_time}</span>
            </div>
          </div>
        </div>

        {/* Heart Rate */}
        <div className="p-5 rounded-xl bg-ink-850 border border-ink-700">
          <div className="flex items-center gap-2 text-ink-400 mb-4">
            <Heart size={15} />
            <span className="text-[10px] uppercase tracking-[0.15em]">Heart Rate</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-sans text-3xl text-accent">{metrics.bpm_avg}</span>
            <span className="text-sm text-ink-400">avg BPM</span>
          </div>
          <div className="flex gap-6 mt-3 text-xs font-sans">
            <div>
              <span className="text-ink-500">Min </span>
              <span className="text-ink-200">{metrics.bpm_min}</span>
            </div>
            <div>
              <span className="text-ink-500">Max </span>
              <span className="text-ink-200">{metrics.bpm_max}</span>
            </div>
            <div>
              <span className="text-ink-500">SpO₂ </span>
              <span className="text-ink-200">{metrics.o2_percent}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nutrition & Hydration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard icon={Activity} label="Calories In" value={`${metrics.calories_in}`} unit="kcal" />
        <MetricCard icon={Activity} label="Protein In" value={`${metrics.protein_in}`} unit="g" />
        <MetricCard icon={Droplet} label="Water Intake" value={`${(metrics.water_intake_ml / 1000).toFixed(1)}`} unit="L" />
      </div>

      {/* Diet Flags */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3">Diet</h4>
        <div className="flex gap-3">
          <DietFlag label="No Oil" active={metrics.no_oil} />
          <DietFlag label="No Sugar" active={metrics.no_sugar} />
        </div>
      </div>

      {/* Movement & Sun */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard icon={Footprints} label="Steps" value={metrics.steps.toLocaleString()} unit="steps" />
        <MetricCard icon={Sun} label="Sun Exposure" value={`${metrics.sun_exposure_minutes}`} unit="min" />
      </div>

      {/* Body Metrics */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-4">Body Metrics</h4>
        <div className="grid grid-cols-3 gap-4">
          <BodyMetric label="Weight" value={visual.weight_kg} unit="kg" />
          <BodyMetric label="Waist" value={visual.waist_cm} unit="cm" />
          <BodyMetric label="Chest" value={visual.chest_cm} unit="cm" />
        </div>
      </div>

      {/* Skincare & Grooming */}
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.2em] text-ink-400 mb-3">Skincare & Grooming</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <CareFlag label="Morning Serum" active={metrics.morning_serum} icon={Sparkles} />
          <CareFlag label="Night Serum" active={metrics.night_serum} icon={Sparkles} />
          <CareFlag label="Face Wash" active={metrics.face_wash} icon={Droplet} />
          <CareFlag label="Sunscreen" active={metrics.sunscreen} icon={Sun} />
          <CareFlag label="AM Teeth" active={metrics.morning_teeth_brush} icon={Eye} />
          <CareFlag label="PM Teeth" active={metrics.night_teeth_brush} icon={Eye} />
          <CareFlag label="Vitamin" active={metrics.vitamin_intake} icon={Pill} />
          <CareFlag label="Fatigue" active={metrics.fatigue_level === 'Low'} icon={Thermometer}
            overrideLabel={metrics.fatigue_level} />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, unit }: { icon: typeof Heart; label: string; value: string; unit: string }) {
  return (
    <div className="p-4 rounded-xl bg-ink-850 border border-ink-700">
      <div className="flex items-center gap-2 text-ink-400 mb-2">
        <Icon size={14} />
        <span className="text-[10px] uppercase tracking-[0.15em]">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-sans text-xl text-ink-100">{value}</span>
        <span className="text-xs text-ink-400">{unit}</span>
      </div>
    </div>
  );
}

function DietFlag({ label, active }: { label: string; active: boolean }) {
  return (
    <div className={`px-4 py-2.5 rounded-lg border transition-all duration-200 ${active ? 'bg-success/10 border-success/30 text-success' : 'bg-error/10 border-error/30 text-error'
      }`}>
      <span className="text-sm font-500">{label}</span>
    </div>
  );
}

function BodyMetric({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="p-4 rounded-xl bg-ink-850 border border-ink-700 text-center">
      <div className="text-[10px] uppercase tracking-[0.15em] text-ink-400">{label}</div>
      <div className="font-sans text-xl text-ink-100 mt-2">
        {value}<span className="text-xs text-ink-400 ml-1">{unit}</span>
      </div>
    </div>
  );
}

function CareFlag({ label, active, icon: Icon, overrideLabel }: { label: string; active: boolean; icon: typeof Heart; overrideLabel?: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-all duration-200 ${active ? 'bg-success/10 border-success/30' : 'bg-error/10 border-error/30'
      }`}>
      <Icon size={14} className={active ? 'text-success' : 'text-ink-500'} />
      <span className={`text-xs ${active ? 'text-ink-100' : 'text-ink-500'}`}>
        {overrideLabel || label}
      </span>
    </div>
  );
}

function calcSleepHours(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  return (mins / 60).toFixed(1);
}
