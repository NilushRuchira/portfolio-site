'use client';

import { useId, useMemo, type ReactNode } from 'react';
import { LineIcon } from '@/components/ui/icons';
import { pillStyles, subheadStyle } from '@/components/ui/styles';
import { cn } from '@/lib/cn';
import { languageNames, useStrings } from '@/lib/i18n';
import { setMotion, useMotionChoice, type MotionChoice } from '@/lib/motion';
import { deviceTimeZone, resetSettings, updateSettings, useClock, useSettings } from '@/lib/settings';
import { languages, type ClockStyle, type Style, type TextSize, type Theme } from '@/lib/settings-choice';

const zoneName = (zone: string) => zone.replaceAll('_', ' ').replaceAll('/', ' / ');

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-t-2 border-line pt-5 first:border-t-0 first:pt-0">
      <h2 className={subheadStyle}>{title}</h2>
      {children}
    </section>
  );
}

/** A row of radio buttons drawn as one segmented control. */
function Choice<T extends string>({ legend, hideLegend, value, options, onChange }: { legend: string; hideLegend?: boolean; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className={hideLegend ? 'sr-only' : 'mb-2 font-semibold'}>{legend}</legend>
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-[24px] bg-mist p-1">
        {options.map((option) => (
          <label key={option.value} className="relative">
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="peer sr-only" />
            <span className="inline-flex min-h-10 cursor-pointer items-center rounded-pill px-4 font-semibold transition-colors duration-150 peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt hover:bg-slate peer-checked:hover:bg-ink">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Switch({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="relative flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block font-semibold">{label}</span>
        {note && <span className="block text-sm text-soft">{note}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 flex-none rounded-pill bg-line transition-colors duration-150 peer-checked:bg-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:transition-transform after:duration-150 after:content-[''] peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function Settings() {
  const settings = useSettings();
  const motion = useMotionChoice();
  const t = useStrings();
  const s = t.settings;
  const clock = useClock(true);
  const timeZoneId = useId();
  const device = useMemo(() => deviceTimeZone(), []);
  const zones = useMemo(() => {
    const all = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
    return all.includes(device) ? all : [device, ...all];
  }, [device]);

  return (
    <div className="grid max-w-[560px] gap-7 p-6 pb-8 phone:p-5">
      <Section title={s.language}>
        <Choice
          legend={s.language}
          hideLegend
          value={settings.language}
          options={languages.map((language) => ({ value: language, label: languageNames[language] }))}
          onChange={(language) => updateSettings({ language })}
        />
        <p className="-mt-2 text-sm text-soft">{s.languageNote}</p>
      </Section>

      <Section title={s.appearance}>
        <Choice<Theme>
          legend={s.theme}
          value={settings.theme}
          options={[
            { value: 'light', label: s.light },
            { value: 'dark', label: s.dark },
            { value: 'system', label: s.matchDevice },
          ]}
          onChange={(theme) => updateSettings({ theme })}
        />
        <Choice<Style>
          legend={s.style}
          value={settings.style}
          options={[
            { value: 'classic', label: s.classic },
            { value: 'native', label: s.native },
            { value: 'glass', label: s.glass },
          ]}
          onChange={(style) => updateSettings({ style })}
        />
        <p className="-mt-2 text-sm text-soft">{s.styleNote}</p>
      </Section>

      <Section title={s.dateTime}>
        <div>
          <label htmlFor={timeZoneId} className="mb-2 block font-semibold">
            {s.timeZone}
          </label>
          {/* Drawn like the segmented controls around it; the list that opens stays the device's own. */}
          <div className="relative">
            <select
              id={timeZoneId}
              value={settings.timeZone}
              onChange={(event) => updateSettings({ timeZone: event.target.value })}
              className="min-h-12 w-full cursor-pointer appearance-none truncate rounded-[24px] bg-mist pr-12 pl-5 font-semibold text-ink transition-colors duration-150 hover:bg-slate [&_option]:bg-white [&_option]:font-normal [&_option]:text-ink"
            >
              <option value="">
                {s.automatic} ({zoneName(device)})
              </option>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zoneName(zone)}
                </option>
              ))}
            </select>
            <LineIcon name="chevron" className="pointer-events-none absolute top-1/2 right-5 w-[18px] -translate-y-1/2 text-soft" />
          </div>
          <p className="mt-2 text-sm text-soft" aria-live="polite">
            {s.timeThere}: <strong className="text-ink tabular-nums">{clock}</strong>
          </p>
        </div>
        <Choice<ClockStyle>
          legend={s.clock}
          value={settings.clock}
          options={[
            { value: 'auto', label: s.automatic },
            { value: '12', label: s.hours12 },
            { value: '24', label: s.hours24 },
          ]}
          onChange={(clockStyle) => updateSettings({ clock: clockStyle })}
        />
      </Section>

      <Section title={s.accessibility}>
        <Choice<MotionChoice>
          legend={s.animations}
          value={motion}
          options={[
            { value: 'system', label: s.matchDevice },
            { value: 'on', label: s.on },
            { value: 'off', label: s.off },
          ]}
          onChange={setMotion}
        />
        <Choice<TextSize>
          legend={s.textSize}
          value={settings.textSize}
          options={[
            { value: 'default', label: s.sizeDefault },
            { value: 'large', label: s.sizeLarge },
            { value: 'larger', label: s.sizeLarger },
          ]}
          onChange={(textSize) => updateSettings({ textSize })}
        />
        <Switch label={s.contrast} note={s.contrastNote} checked={settings.contrast} onChange={(contrast) => updateSettings({ contrast })} />
        <Switch label={s.underlineLinks} checked={settings.underlineLinks} onChange={(underlineLinks) => updateSettings({ underlineLinks })} />
      </Section>

      <div>
        <button
          type="button"
          className={cn(pillStyles.outline)}
          onClick={() => {
            resetSettings();
            setMotion('system');
          }}
        >
          {s.reset}
        </button>
      </div>
    </div>
  );
}
