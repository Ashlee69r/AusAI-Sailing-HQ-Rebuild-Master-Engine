import React, { useState } from 'react';
import {
  Sun,
  BatteryCharging,
  Cpu,
  Tv,
  Wifi,
  Snowflake,
  CheckCircle2,
  RefreshCw,
  Download,
  FileDown,
} from 'lucide-react';
import { SOLAR_CALCULATOR_DEFAULT } from '../data/masterRebuildData';
import { usePersistedState } from '../hooks/usePersistedState';
import { calculateSolarEnergyBalance } from '../utils/ausaiCalculators';
import { triggerTextDownload } from '../utils/executiveExport';
import { downloadSolarSpecPdf } from '../utils/pdfExport';

interface SolarConfig {
  miniPcWatts: number;
  miniPcHours: number;
  rtxWatts: number;
  rtxHours: number;
  monitorWatts: number;
  monitorHours: number;
  internetWatts: number;
  internetHours: number;
  fridgeWatts: number;
  fridgeDutyPercent: number;
  lightingPumpWatts: number;
  lightingPumpHours: number;
  solarWatts: number;
  sunHours: number;
  batteryAh: number;
  voltage: number;
  useNativeDcDc?: boolean;
}

const DEFAULT_SOLAR_CONFIG: SolarConfig = {
  miniPcWatts: SOLAR_CALCULATOR_DEFAULT.miniPcWatts,
  miniPcHours: 10,
  rtxWatts: SOLAR_CALCULATOR_DEFAULT.rtxWorkstationWatts,
  rtxHours: SOLAR_CALCULATOR_DEFAULT.rtxHoursPerDay,
  monitorWatts: SOLAR_CALCULATOR_DEFAULT.monitorWatts,
  monitorHours: 8,
  internetWatts: SOLAR_CALCULATOR_DEFAULT.starlinkOr5gWatts,
  internetHours: 12,
  fridgeWatts: SOLAR_CALCULATOR_DEFAULT.fridgeWatts,
  fridgeDutyPercent: 35,
  lightingPumpWatts: SOLAR_CALCULATOR_DEFAULT.ledAndPumpsWatts,
  lightingPumpHours: 6,
  solarWatts: SOLAR_CALCULATOR_DEFAULT.solarPanelsWatts,
  sunHours: SOLAR_CALCULATOR_DEFAULT.peakSunHoursBrisbane,
  batteryAh: SOLAR_CALCULATOR_DEFAULT.batteryCapacityAh,
  voltage: 12.8,
  useNativeDcDc: true,
};

const SEASON_PRESETS = [
  { label: 'Summer (6.0h)', sunHours: 6.0 },
  { label: 'Annual Avg (5.2h)', sunHours: 5.2 },
  { label: 'Winter (4.2h)', sunHours: 4.2 },
  { label: 'Overcast Storm (1.4h)', sunHours: 1.4 },
];

export const SolarAndBatteryCalculator: React.FC = () => {
  const [cfg, setCfg] = usePersistedState<SolarConfig>('solar_calculator_config', DEFAULT_SOLAR_CONFIG);
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);

  const {
    miniPcWatts,
    miniPcHours,
    rtxWatts,
    rtxHours,
    monitorWatts,
    monitorHours,
    internetWatts,
    internetHours,
    fridgeWatts,
    fridgeDutyPercent,
    lightingPumpWatts,
    lightingPumpHours,
    solarWatts,
    sunHours,
    batteryAh,
    voltage,
  } = cfg;
  const useNativeDcDc = cfg.useNativeDcDc !== false;

  const energy = calculateSolarEnergyBalance({ ...cfg, useNativeDcDc });
  const recommendedMpptAmps = Math.max(20, Math.ceil(((solarWatts / voltage) * 1.25) / 10) * 10);

  const handleDownloadSpec = () => {
    const today = new Date().toISOString().substring(0, 10);
    const md = [
      `# AusAI Sailing HQ Off-Grid Solar & LiFePO4 Specification`,
      '',
      `- **Generated:** ${today} (Moreton Bay, QLD)`,
      `- **Power Topology:** ${useNativeDcDc ? '12V Native DC-DC Priority' : '240V AC Inverter Active'}`,
      `- **Solar Array:** ${solarWatts}W (${sunHours.toFixed(1)}h peak sun -> ${Math.round(energy.totalSolarGenerationWh)} Wh/day harvest @ 85% MPPT)`,
      `- **Recommended MPPT Controller:** ${recommendedMpptAmps}A 12V/24V (25% safety margin)`,
      `- **LiFePO4 Battery Bank:** ${batteryAh}Ah @ ${voltage}V (${Math.round(energy.usableBatteryWh)} Wh usable @ 85% DoD)`,
      `- **Daily Consumption:** ${Math.round(energy.totalDailyConsumptionWh)} Wh/day (~${energy.totalDailyAh.toFixed(1)} Ah · +${energy.inverterOverheadWh}Wh conversion loss)`,
      `- **Net Daily Balance:** ${energy.netDailyBalanceWh >= 0 ? '+' : ''}${Math.round(energy.netDailyBalanceWh)} Wh/day`,
      `- **No-Sun Autonomy:** ${energy.autonomyDays === null ? 'Standby' : `${energy.autonomyDays.toFixed(1)} days`}`,
    ].join('\n') + '\n';
    triggerTextDownload(md, `AusAI_Solar_Power_Spec_${today}.md`, 'text/markdown;charset=utf-8');
  };

  const handleDownloadPdf = () => {
    const result = downloadSolarSpecPdf({
      useNativeDcDc,
      solarWatts,
      sunHours,
      batteryAh,
      voltage,
      recommendedMpptAmps,
      loads: [
        {
          name: 'Mini PC / Laptop',
          watts: miniPcWatts,
          hoursOrDuty: `${miniPcHours} hrs/day`,
          dailyWh: energy.miniPcDailyWh,
        },
        {
          name: 'RTX 4060 Workstation',
          watts: rtxWatts,
          hoursOrDuty: `${rtxHours} hrs/day`,
          dailyWh: energy.rtxDailyWh,
        },
        {
          name: 'Efficient Monitor',
          watts: monitorWatts,
          hoursOrDuty: `${monitorHours} hrs/day`,
          dailyWh: energy.monitorDailyWh,
        },
        {
          name: 'Starlink Mini / 5G Router',
          watts: internetWatts,
          hoursOrDuty: `${internetHours} hrs/day`,
          dailyWh: energy.internetDailyWh,
        },
        {
          name: '12V Compressor Fridge',
          watts: fridgeWatts,
          hoursOrDuty: `${fridgeDutyPercent}% duty (24h)`,
          dailyWh: energy.fridgeDailyWh,
        },
        {
          name: 'LED Cabin Lights & Water/Bilge Pumps',
          watts: lightingPumpWatts,
          hoursOrDuty: `${lightingPumpHours} hrs/day`,
          dailyWh: energy.lightingPumpDailyWh,
        },
      ],
      totalDailyConsumptionWh: energy.totalDailyConsumptionWh,
      totalDailyAh: energy.totalDailyAh,
      inverterOverheadWh: energy.inverterOverheadWh,
      totalSolarGenerationWh: energy.totalSolarGenerationWh,
      netDailyBalanceWh: energy.netDailyBalanceWh,
      usableBatteryWh: energy.usableBatteryWh,
      autonomyDays: energy.autonomyDays,
    });
    setPdfNotice(`Downloaded ${result.filename} (${result.pageCount}p · ${result.sizeKb} KB)`);
    setTimeout(() => setPdfNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 mb-1">
              <Sun className="w-4 h-4" />
              <span>Off-Grid Maritime Energy &amp; AI Architecture</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Sailing HQ Solar &amp; LiFePO4 Power Sizer
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Models real-world Moreton Bay energy balance including MPPT efficiency, LiFePO4 85% usable depth-of-discharge, and 12V DC-DC vs AC inverter overhead.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs font-mono transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export .PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSpec}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-mono border border-amber-500/40 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Spec .MD</span>
            </button>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_SOLAR_CONFIG)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-mono border border-zinc-700 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Baseline</span>
            </button>
          </div>
        </div>
        {pdfNotice && (
          <div className="pt-2.5 border-t border-zinc-800/80 text-xs font-mono text-emerald-400">
            {pdfNotice}
          </div>
        )}

        {/* Brisbane Seasonal & Power Topology Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800/80 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Moreton Bay seasonal sun presets">
            <span className="text-zinc-500 text-[11px] mr-1">Moreton Bay Sun:</span>
            {SEASON_PRESETS.map((preset) => {
              const isSelected = Math.abs(sunHours - preset.sunHours) < 0.05;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCfg((prev) => ({ ...prev, sunHours: preset.sunHours }))}
                  className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-zinc-800 text-amber-400 font-bold border border-zinc-700'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded border border-zinc-800" role="group" aria-label="LiFePO4 battery bus voltage">
              {[12.8, 25.6].map((busV) => (
                <button
                  key={busV}
                  type="button"
                  aria-pressed={Math.abs(voltage - busV) < 0.1}
                  onClick={() => setCfg((prev) => ({ ...prev, voltage: busV }))}
                  className={`px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap ${
                    Math.abs(voltage - busV) < 0.1
                      ? 'bg-zinc-800 text-cyan-400 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {busV}V Bus
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded border border-zinc-800" role="group" aria-label="Power conversion mode">
              <button
                type="button"
                aria-pressed={useNativeDcDc}
                onClick={() => setCfg((prev) => ({ ...prev, useNativeDcDc: true }))}
                className={`px-2.5 py-1 rounded text-[11px] transition-colors whitespace-nowrap ${
                  useNativeDcDc
                    ? 'bg-zinc-800 text-emerald-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                12V Native DC-DC
              </button>
              <button
                type="button"
                aria-pressed={!useNativeDcDc}
                onClick={() => setCfg((prev) => ({ ...prev, useNativeDcDc: false }))}
                className={`px-2.5 py-1 rounded text-[11px] transition-colors whitespace-nowrap ${
                  !useNativeDcDc
                    ? 'bg-zinc-800 text-amber-400 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                240V AC Inverter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-[11px] text-zinc-500">Daily Consumption</span>
          <div className="text-xl font-bold text-zinc-200">
            {Math.round(energy.totalDailyConsumptionWh)} <span className="text-xs text-zinc-500 font-normal">Wh/day</span>
          </div>
          <span className="text-[11px] text-zinc-400 block">
            ~{energy.totalDailyAh.toFixed(1)} Ah @ {voltage}V · +{energy.inverterOverheadWh}Wh loss
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-[11px] text-zinc-500">Solar Harvest (85% MPPT)</span>
          <div className="text-xl font-bold text-amber-400">
            {Math.round(energy.totalSolarGenerationWh)} <span className="text-xs text-zinc-500 font-normal">Wh/day</span>
          </div>
          <span className="text-[11px] text-zinc-400 block">
            {solarWatts}W Array · {sunHours.toFixed(1)}h Peak Sun
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-[11px] text-zinc-500">Net Daily Balance</span>
          <div className={`text-xl font-bold ${energy.netDailyBalanceWh >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {energy.netDailyBalanceWh >= 0
              ? `+${Math.round(energy.netDailyBalanceWh)}`
              : Math.round(energy.netDailyBalanceWh)}
            <span className="text-xs text-zinc-500 font-normal"> Wh</span>
          </div>
          <span className="text-[11px] text-zinc-400 block">
            {energy.netDailyBalanceWh >= 0 ? 'Surplus charging bank' : 'Deficit — drains battery'}
          </span>
        </div>

        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-1">
          <span className="text-[11px] text-zinc-500">No-Sun Autonomy</span>
          <div
            className={`text-xl font-bold ${
              energy.autonomyDays === null || energy.autonomyDays >= 1.5
                ? 'text-emerald-400'
                : 'text-amber-400'
            }`}
          >
            {energy.autonomyDays === null ? 'Standby' : `${energy.autonomyDays.toFixed(1)}`}
            {energy.autonomyDays !== null && (
              <span className="text-xs text-zinc-500 font-normal"> Days</span>
            )}
          </div>
          <span className="text-[11px] text-zinc-400 block">
            {batteryAh}Ah LiFePO4 ({Math.round(energy.usableBatteryWh)} Wh usable)
          </span>
        </div>
      </div>

      {/* Main Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Computing & Living Loads */}
        <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="text-xs font-mono font-bold text-white flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>Technology &amp; Cabin Loads</span>
            </h3>
            <span className="text-[11px] font-mono text-zinc-500">
              {useNativeDcDc ? '12V DC-DC Priority' : 'AC Inverter Active'}
            </span>
          </div>

          <div className="space-y-4 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-minipc" className="flex items-center space-x-1.5">
                  <Cpu className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Mini PC / Laptop ({miniPcWatts}W)</span>
                </label>
                <span className="text-emerald-400">{miniPcHours} hrs/day ({energy.miniPcDailyWh} Wh)</span>
              </div>
              <input
                id="solar-minipc"
                type="range"
                min={0}
                max={24}
                value={miniPcHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, miniPcHours: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-rtx" className="flex items-center space-x-1.5">
                  <Cpu className="w-3.5 h-3.5 text-amber-500" />
                  <span>RTX 4060 Workstation ({rtxWatts}W peak)</span>
                </label>
                <span className="text-amber-400">{rtxHours} hrs/day ({Math.round(energy.rtxDailyWh)} Wh)</span>
              </div>
              <input
                id="solar-rtx"
                type="range"
                min={0}
                max={8}
                step={0.5}
                value={rtxHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, rtxHours: Number(e.target.value) }))}
                className="w-full accent-amber-500"
              />
              <p className="text-[11px] text-zinc-500 font-sans">
                Schedule heavy Demucs separation and video renders during peak Moreton Bay sun (10:30–14:30).
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-monitor" className="flex items-center space-x-1.5">
                  <Tv className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Efficient Monitor ({monitorWatts}W)</span>
                </label>
                <span className="text-zinc-300">{monitorHours} hrs/day ({energy.monitorDailyWh} Wh)</span>
              </div>
              <input
                id="solar-monitor"
                type="range"
                min={0}
                max={16}
                value={monitorHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, monitorHours: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-net" className="flex items-center space-x-1.5">
                  <Wifi className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Starlink Mini / 5G Router ({internetWatts}W)</span>
                </label>
                <span className="text-cyan-400">{internetHours} hrs/day ({energy.internetDailyWh} Wh)</span>
              </div>
              <input
                id="solar-net"
                type="range"
                min={0}
                max={24}
                value={internetHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, internetHours: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                <span className="text-zinc-500 font-sans">AU Dec 2026: Starlink Mini Roam 100GB ($85/mo, 16–25W DC-DC via 100W PD):</span>
                <div className="flex items-center gap-1">
                  {[
                    { label: '5G Router (12W)', watts: 12 },
                    { label: 'Starlink Mini (22W)', watts: 22 },
                    { label: 'Heavy / Gen3 (45W)', watts: 45 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      aria-pressed={internetWatts === p.watts}
                      onClick={() => setCfg((prev) => ({ ...prev, internetWatts: p.watts }))}
                      className={`px-2 py-0.5 rounded border transition-colors ${
                        internetWatts === p.watts
                          ? 'bg-zinc-800 border-cyan-500/60 text-cyan-300 font-bold'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-fridge" className="flex items-center space-x-1.5">
                  <Snowflake className="w-3.5 h-3.5 text-blue-400" />
                  <span>12V Compressor Fridge ({fridgeWatts}W @ {fridgeDutyPercent}% duty)</span>
                </label>
                <span className="text-blue-400">{Math.round(energy.fridgeDailyWh)} Wh/day</span>
              </div>
              <input
                id="solar-fridge"
                type="range"
                min={0}
                max={60}
                value={fridgeDutyPercent}
                onChange={(e) => setCfg((prev) => ({ ...prev, fridgeDutyPercent: Number(e.target.value) }))}
                className="w-full accent-blue-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-lights" className="flex items-center space-x-1.5">
                  <Sun className="w-3.5 h-3.5 text-zinc-500" />
                  <span>LED Cabin Lights &amp; Water/Bilge Pumps ({lightingPumpWatts}W)</span>
                </label>
                <span className="text-zinc-300">{lightingPumpHours} hrs/day ({energy.lightingPumpDailyWh} Wh)</span>
              </div>
              <input
                id="solar-lights"
                type="range"
                min={0}
                max={16}
                value={lightingPumpHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, lightingPumpHours: Number(e.target.value) }))}
                className="w-full accent-zinc-400"
              />
            </div>
          </div>
        </div>

        {/* Solar & Battery Hardware Configuration */}
        <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="text-xs font-mono font-bold text-white flex items-center space-x-2">
              <BatteryCharging className="w-4 h-4 text-amber-400" />
              <span>Solar Array &amp; LiFePO4 Storage</span>
            </h3>
            <span className="text-[11px] font-mono text-zinc-500">Moreton Bay Sun Model</span>
          </div>

          <div className="space-y-4 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-array">Solar Array Capacity (e.g. 3×200W Arch)</label>
                <span className="text-amber-400 font-bold">{solarWatts} W</span>
              </div>
              <input
                id="solar-array"
                type="range"
                min={200}
                max={1200}
                step={50}
                value={solarWatts}
                onChange={(e) => setCfg((prev) => ({ ...prev, solarWatts: Number(e.target.value) }))}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-sun">Peak Sun Hours (Brisbane: 4.2h winter – 6.0h summer)</label>
                <span className="text-amber-400 font-bold">{sunHours.toFixed(1)} hrs</span>
              </div>
              <input
                id="solar-sun"
                type="range"
                min={1.0}
                max={7.0}
                step={0.2}
                value={sunHours}
                onChange={(e) => setCfg((prev) => ({ ...prev, sunHours: Number(e.target.value) }))}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-zinc-300">
                <label htmlFor="solar-battery">LiFePO4 Battery Bank Capacity</label>
                <span className="text-emerald-400 font-bold">{batteryAh} Ah @ {voltage}V</span>
              </div>
              <input
                id="solar-battery"
                type="range"
                min={100}
                max={600}
                step={25}
                value={batteryAh}
                onChange={(e) => setCfg((prev) => ({ ...prev, batteryAh: Number(e.target.value) }))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="p-3 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-400">Recommended MPPT Controller (25% Margin):</span>
              <span className="text-amber-400 font-bold">{recommendedMpptAmps}A @ {voltage}V</span>
            </div>

            <div className="p-3.5 rounded bg-zinc-900/60 border border-zinc-800 text-[11px] font-sans text-zinc-400 space-y-2">
              <div className="flex items-center space-x-1.5 text-emerald-400 font-mono font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Off-Grid DC Efficiency Architecture</span>
              </div>
              <p className="leading-relaxed">
                Running laptop, Starlink Mini, and monitor on native <strong>12V DC-DC converters</strong> avoids ~250–380 Wh/day of continuous 240V AC inverter idle &amp; conversion loss—keeping your 600W array + 300Ah LiFePO4 bank in surplus even through Brisbane winter.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
