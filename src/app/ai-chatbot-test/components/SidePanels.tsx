'use client';

import Source from '../source';
import JsonViewer from './JsonViewer';
import DataTrackingViewer from './DataTrackingViewer';
import { useChatUIStore } from '../store';

/**
 * Side panels (Source, JsonViewer, DataTrackingViewer) subscribe to
 * useChatUIStore internally — isolating re-renders from the main
 * Chat page and message list.
 */
export default function SidePanels() {
  const selectedAnswer = useChatUIStore((s) => s.selectedAnswer);
  const isJsonViewerOpen = useChatUIStore((s) => s.isJsonViewerOpen);
  const isDataTrackingViewer = useChatUIStore((s) => s.isDataTrackingViewer);

  return (
    <>
      {selectedAnswer && !isDataTrackingViewer && <Source />}
      {isJsonViewerOpen && <JsonViewer />}
      {isDataTrackingViewer && <DataTrackingViewer />}
    </>
  );
}
