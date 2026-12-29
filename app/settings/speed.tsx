import React from 'react';
import { Stack, useIsFocused } from 'expo-router';
import { SectionHeader } from '../../components/ui';
import { SettingsPage } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { SpeedSection } from '../../components/settings/SpeedSection';
import { QueueSection } from '../../components/settings/QueueSection';
import { BoostCard } from '../../components/settings/BoostCard';
import { networkCopy } from '../../constants/copy';

import { SpeedChart } from '../../components/SpeedChart';
import { useEngineTelemetryWhile } from '../../context/EngineContext';

function LiveSpeed() {
  const focused = useIsFocused();
  const { telemetry, listsLive } = useEngineTelemetryWhile(focused);
  const sample = React.useRef({ value: telemetry, count: 0 });
  if (focused && listsLive && (sample.current.value !== telemetry || !sample.current.count)) {
    sample.current = { value: telemetry, count: sample.current.count + 1 };
  }
  if (!listsLive) return null;
  return <SpeedChart downBps={telemetry.totalDownloadSpeedBytes} upBps={telemetry.totalUploadSpeedBytes}
    sampleId={sample.current.count} />;
}

/** Asks the downloader on its own, so its answer draws the banner and not the whole page. */
function Restart() {
  const { restartPending, busy, restart } = useNetworkStatus();
  return <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />;
}

export default function SpeedSettings() {
  return (
    <SettingsPage title="Speed and sharing">
      <Stack.Screen options={{ headerShown: false }} />
      <Restart />
      <LiveSpeed />
      <SpeedSection />
      <SectionHeader title={networkCopy.boost.header} />
      <BoostCard />
      <SectionHeader title="Queue" />
      <QueueSection />
    </SettingsPage>
  );
}
