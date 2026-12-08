import { useCallback, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { JABALPUR_CENTER } from '../data/aquagridData';
import { Language, LeakageReportDoc, WardSupplyZone } from '../types/aquagrid';
import { StatusBadgeText, supplyStatusToSeverity } from './StatusBadgeText';

interface AquaGridGoogleMapProps {
  lang: Language;
  wards: WardSupplyZone[];
  reports?: LeakageReportDoc[];
  selectedWardId?: string | null;
  onSelectWard?: (ward: WardSupplyZone) => void;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (lat: number, lng: number) => void;
  heightClass?: string;
}

function WardMarker({
  ward,
  lang,
  isOpen,
  onOpen,
  onClose,
}: {
  ward: WardSupplyZone;
  lang: Language;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const colors =
    ward.status === 'available'
      ? { bg: '#0284c7', border: '#0369a1', glyph: '#ffffff' }
      : ward.status === 'low_supply'
      ? { bg: '#d97706', border: '#b45309', glyph: '#ffffff' }
      : { bg: '#dc2626', border: '#b91c1c', glyph: '#ffffff' };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: ward.lat, lng: ward.lng }}
        onClick={onOpen}
        title={ward.name[lang]}
      >
        <Pin
          background={colors.bg}
          borderColor={colors.border}
          glyphColor={colors.glyph}
          scale={1.05}
        />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={260}>
          <div className="p-1 text-slate-900 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900">
              {ward.ward} · {ward.name[lang]}
            </div>
            <div className="text-[11px] text-slate-600">{ward.sourcePlant}</div>
            <StatusBadgeText severity={supplyStatusToSeverity(ward.status)} lang="en" />
            <div className="text-[11px] font-mono tabular-nums text-slate-700 pt-1 border-t border-slate-200">
              {lang === 'en' ? 'Availability:' : 'उपलब्धता:'} {ward.availabilityPct}% · {ward.pressureBar} bar
            </div>
            <div className="text-[11px] text-slate-600">
              {lang === 'en' ? 'Morning:' : 'सुबह:'} {ward.scheduleMorning}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function LeakageMarker({
  report,
  isOpen,
  onOpen,
  onClose,
}: {
  report: LeakageReportDoc;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: report.lat, lng: report.lng }}
        onClick={onOpen}
        title={report.locality}
      >
        <div
          className={`w-4 h-4 rounded-full border-2 border-white shadow-sm ${
            report.severity === 'critical'
              ? 'bg-red-600'
              : report.severity === 'warning'
              ? 'bg-amber-500'
              : 'bg-emerald-600'
          }`}
        />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={240}>
          <div className="p-1 text-slate-900 space-y-1">
            <div className="text-xs font-semibold">{report.locality}</div>
            <div className="text-[11px] text-slate-600">
              {report.ward} · {report.issueType.replace('_', ' ')}
            </div>
            <p className="text-[11px] text-slate-700">{report.description}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function AquaGridGoogleMap({
  lang,
  wards,
  reports = [],
  selectedWardId,
  onSelectWard,
  pickedCoords,
  onPickCoords,
  heightClass = 'h-[420px]',
}: AquaGridGoogleMapProps) {
  const status = useApiLoadingStatus();
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(selectedWardId ?? null);

  const handleMapClick = useCallback(
    (ev: { detail: { latLng?: { lat: number; lng: number } | null } }) => {
      if (onPickCoords && ev.detail.latLng) {
        onPickCoords(
          Number(ev.detail.latLng.lat.toFixed(5)),
          Number(ev.detail.latLng.lng.toFixed(5))
        );
      }
    },
    [onPickCoords]
  );

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div
        className={`${heightClass} w-full bg-white/85 dark:bg-[#072347]/75 backdrop-blur-md border border-sky-200/80 dark:border-sky-300/20 rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-2`}
      >
        <p className="text-sm font-medium text-slate-800 dark:text-white">
          {lang === 'en'
            ? 'Google Maps view could not be loaded right now.'
            : 'गूगल मैप्स दृश्य अभी लोड नहीं हो सका।'}
        </p>
        <p className="text-xs text-slate-500 dark:text-sky-200/75 max-w-md">
          {lang === 'en'
            ? 'All ward supply schedules, availability percentages, and coordinates remain active in the table below.'
            : 'सभी वार्ड आपूर्ति समय-सारणी और निर्देशांक नीचे तालिका में सक्रिय हैं।'}
        </p>
      </div>
    );
  }

  return (
    <div className={`${heightClass} w-full rounded-xl overflow-hidden border border-sky-200/80 dark:border-sky-300/25 bg-sky-100/70 dark:bg-[#041833]/85`}>
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={JABALPUR_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        disableDefaultUI={false}
        onClick={handleMapClick}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {wards.map((ward) => (
          <WardMarker
            key={ward.id}
            ward={ward}
            lang={lang}
            isOpen={activeMarkerId === ward.id}
            onOpen={() => {
              setActiveMarkerId(ward.id);
              onSelectWard?.(ward);
            }}
            onClose={() => setActiveMarkerId(null)}
          />
        ))}

        {reports.map((rep) => (
          <LeakageMarker
            key={rep.id}
            report={rep}
            isOpen={activeMarkerId === rep.id}
            onOpen={() => setActiveMarkerId(rep.id)}
            onClose={() => setActiveMarkerId(null)}
          />
        ))}

        {pickedCoords && (
          <AdvancedMarker position={pickedCoords} title="Selected GPS Location">
            <Pin background="#0284c7" borderColor="#0c4a6e" glyphColor="#ffffff" scale={1.15} />
          </AdvancedMarker>
        )}
      </GoogleMap>
    </div>
  );
}
