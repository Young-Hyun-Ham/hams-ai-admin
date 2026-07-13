'use client';

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
  SetStateAction,
  Dispatch,
} from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SaveIcon from '@mui/icons-material/Save';
import ImageIcon from '@mui/icons-material/Image';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import SimCardDownloadIcon from '@mui/icons-material/SimCardDownload';

import { loadBpmnToolkit } from '@/hooks/useBpmnLazyLoader';
// CSS for bpmn-js and the properties panel (safe to import at the top level)
import 'anx-bpmn-js/dist/assets/diagram-js.css';
import 'anx-bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'anx-bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css';
import 'anx-bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';
import '@bpmn-io/properties-panel/dist/assets/properties-panel.css';
import 'bpmn-js-color-picker/colors/color-picker.css';
import { BpmnFlow, ComboOptions } from '@/lib/types/bpmn';
import { bpmnService } from '@/lib/api/services/bpmnService';

type BpmnModelerType = any;

type Props = {
  bpmnData?: BpmnFlow;
  fileName?: string;
  setLoading: Dispatch<SetStateAction<boolean>>;
  onReady: any;
};

export type BpmnEditorHandle = {
  loadBPMN: (id: string, label: string) => Promise<void>;
};

const BpmnEditor = forwardRef<BpmnEditorHandle, Props>(function BpmnEditor(
  { bpmnData = {}, fileName = 'diagram.bpmn', setLoading, onReady },
  ref,
) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const propsPanelRef = useRef<HTMLDivElement | null>(null);

  const modelerRef = useRef<BpmnModelerType | null>(null);

  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeFileName, setActiveFileName] = useState(() => fileName);
  const [bpmnId, setBpmnId] = useState<string>('');
  const [label, setLabel] = useState<string>('');
  const [ready, setReady] = useState(false);

  const EMPTY_XML = `<?xml version="1.0" encoding="UTF-8"?>
      <bpmn:definitions xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
        xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
        xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
        id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn">
        <bpmn:process id="Process_1" isExecutable="false">
          <bpmn:startEvent id="StartEvent_1" />
        </bpmn:process>
        <bpmndi:BPMNDiagram id="BPMNDiagram_1">
          <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1" />
        </bpmndi:BPMNDiagram>
      </bpmn:definitions>`;

  useEffect(() => {
    setActiveFileName(fileName);
  }, [fileName]);

  const createdRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (createdRef.current || !canvasRef.current) return modelerRef.current;

      try {
        const {
          BpmnModeler,
          additionalModules,
          moddleExtensions,
          createCustomPropsModule,
        } = await loadBpmnToolkit();

        if (!mounted) return;

        const defaultComboOptions = await bpmnService.getBpmnComboData();

        const comboOptions: ComboOptions = defaultComboOptions;
        const modeler = new BpmnModeler({
          container: canvasRef.current,
          propertiesPanel: propsPanelRef.current
            ? { parent: propsPanelRef.current }
            : undefined,
          additionalModules: [
            ...additionalModules,
            createCustomPropsModule({ comboOptions }),
          ],
          moddleExtensions,
          keyboard: { bindTo: document },
        });

        modelerRef.current = modeler;
        createdRef.current = true;
        setReady(true);
        // notify parent that editor is ready
        if (typeof onReady === 'function') onReady();
        setLoadErr(null);
        return modeler;
      } catch (e: any) {
        console.error('[bpmn-js load error]', e);
        setLoadErr(e?.message || 'Failed to load bpmn-js Modeler');
        throw e;
      }
    })();

    return () => {
      mounted = false;
      try {
        modelerRef.current?.destroy();
      } catch (err) {
        console.warn('[bpmn-js cleanup error]', err);
      }
      modelerRef.current = null;
      createdRef.current = false;
    };
  }, [onReady]);

  // Load XML helper
  const loadXml = useCallback(async (xml: string) => {
    if (!modelerRef.current) return;
    try {
      const mdl = await modelerRef.current;

      await mdl.importXML(xml);
      mdl.get('canvas').zoom('fit-viewport');
    } catch (e) {
      console.error('[BPMN Load Error]', e);
    }
  }, []);

  // Actions
  const handleNew = useCallback(async () => {
    if (!modelerRef.current) return;
    const mdl = await modelerRef.current;
    await mdl.importXML(EMPTY_XML);
    mdl.get('canvas').zoom('fit-viewport');
    setActiveFileName('diagram.bpmn');
  }, []);

  const handleOpen = useCallback(async (file: File) => {
    if (!modelerRef.current) return;
    const mdl = await modelerRef.current;
    const text = await file.text();
    await mdl.importXML(text);
    mdl.get('canvas').zoom('fit-viewport');
    setActiveFileName(file.name || 'diagram.bpmn');
  }, []);

  const handleFileInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await handleOpen(file);
      e.target.value = '';
    },
    [handleOpen],
  );

  const handleExportBpmn = useCallback(async () => {
    if (!modelerRef.current) return;
    const mdl = await modelerRef.current;
    const { xml } = await mdl.saveXML({ format: true });

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFileName;
    a.click();
    URL.revokeObjectURL(url);
  }, [activeFileName]);

  const handleSaveToServer = useCallback(async () => {
    if (!modelerRef.current || saving) return;
    const id = bpmnId;
    const name = label;
    if (!id) return;

    try {
      // setSaving(true);
      setLoading(true);
      const mdl = await modelerRef.current;
      const { xml } = await mdl.saveXML({ format: true });

      const { svg } = await mdl.saveSVG();

      // Parse size from SVG
      const parser = new DOMParser();
      const doc = parser.parseFromString(svg, 'image/svg+xml');
      const svgEl = doc.documentElement as unknown as SVGSVGElement;

      const vb = svgEl.viewBox?.baseVal;
      let svgW = vb?.width || parseFloat(svgEl.getAttribute('width') || '0');
      let svgH = vb?.height || parseFloat(svgEl.getAttribute('height') || '0');

      if (!svgW || !svgH) {
        // last resort: default landscape A4-ish
        svgW = 842;
        svgH = 595;
      }

      // Make a PDF (A4) and scale to fit with margins
      const { jsPDF } = await import('jspdf');
      const { svg2pdf } = await import('svg2pdf.js');

      const pdf = new jsPDF({
        orientation: svgW >= svgH ? 'landscape' : 'portrait',
        unit: 'pt',
        format: 'a4',
        compress: true,
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 24; // pt
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;

      const scale = Math.min(maxW / svgW, maxH / svgH);
      const drawW = svgW * scale;
      const drawH = svgH * scale;
      const offX = (pageW - drawW) / 2;
      const offY = (pageH - drawH) / 2;

      // Call svg2pdf WITHOUT preserveAspectRatio
      await svg2pdf(svgEl, pdf as any, {
        x: offX,
        y: offY,
        width: drawW,
        height: drawH,
        // other supported options include: precision, useCSS, fonts, etc.
      });

      const pdfBlob = pdf.output('blob');

      const base64DataUri = await blobToBase64(pdfBlob);

      const pureBase64 = base64DataUri.split(',')[1];

      const bpmnFlowData = {
        name: name,
        prcs_src_chn_id: id,
        bpmn_main_cntn: xml,
        pdf_data: pureBase64,
      };
      await bpmnService.setBpmnFlow(bpmnFlowData);
    } catch (e: any) {
      console.error('[BPMN save error]', e);
      alert(e?.message || 'Failed to save BPMN');
    } finally {
      // setSaving(false);
      setLoading(false);
    }
  }, [bpmnId, saving, setLoading]);

  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onloadend = () => {
        resolve(reader.result as string);
      };

      reader.onerror = reject;

      reader.readAsDataURL(blob);
    });
  }

  const handleExportSVG = useCallback(async () => {
    if (!modelerRef.current) return;
    const mdl = await modelerRef.current;
    const { svg } = await mdl.saveSVG();
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFileName.replace(/\.bpmn$/i, '.svg');
    a.click();
    URL.revokeObjectURL(url);
  }, [activeFileName]);

  const handleExportPDF = useCallback(async () => {
    const mdl = await modelerRef.current!;
    const { svg } = await mdl.saveSVG();

    // Parse size from SVG
    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, 'image/svg+xml');
    const svgEl = doc.documentElement as unknown as SVGSVGElement;

    const vb = svgEl.viewBox?.baseVal;
    let svgW = vb?.width || parseFloat(svgEl.getAttribute('width') || '0');
    let svgH = vb?.height || parseFloat(svgEl.getAttribute('height') || '0');

    if (!svgW || !svgH) {
      // last resort: default landscape A4-ish
      svgW = 842;
      svgH = 595;
    }

    // Make a PDF (A4) and scale to fit with margins
    const { jsPDF } = await import('jspdf');
    const { svg2pdf } = await import('svg2pdf.js');

    const pdf = new jsPDF({
      orientation: svgW >= svgH ? 'landscape' : 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: true,
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 24; // pt
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;

    const scale = Math.min(maxW / svgW, maxH / svgH);
    const drawW = svgW * scale;
    const drawH = svgH * scale;
    const offX = (pageW - drawW) / 2;
    const offY = (pageH - drawH) / 2;

    // Call svg2pdf WITHOUT preserveAspectRatio
    await svg2pdf(svgEl, pdf as any, {
      x: offX,
      y: offY,
      width: drawW,
      height: drawH,
      // other supported options include: precision, useCSS, fonts, etc.
    });

    pdf.save(activeFileName.replace(/\.bpmn$/i, '.pdf'));
  }, [activeFileName]);

  const loadBPMN = useCallback(async (id: string, label: string) => {
    if (!id || !modelerRef.current) return;
    setBpmnId(id);
    setLabel(label);
    setLoading(true);

    try {
      const res = await bpmnService.getBpmnFlow(id);
      const xml = res;
      if (xml) {
        await loadXml(xml);
      } else {
        await loadXml(EMPTY_XML);
      }
      setLoadErr(null);
      const sanitizedId = id.replace(/\.bpmn$/i, '');
      setActiveFileName(`${sanitizedId}.bpmn`);
    } catch (e: any) {
      console.error('[BPMN load error]', e);
      setLoadErr(e?.message || `Failed to load BPMN definition "${id}"`);
    }
    setLoading(false);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      loadBPMN,
    }),
    [loadBPMN],
  );

  const handleFitView = useCallback(async () => {
    const mdl = await modelerRef.current!;
    mdl.get('canvas').zoom('fit-viewport');
  }, []);

  const handleZoomIn = useCallback(async () => {
    const mdl = await modelerRef.current!;
    const canvas = mdl.get('canvas');
    const cur = canvas.zoom();
    const c = canvas.getContainer();
    canvas.zoom(Math.min(5, cur * 1.2), {
      x: c.clientWidth / 2,
      y: c.clientHeight / 2,
    });
  }, []);

  const handleZoomOut = useCallback(async () => {
    const mdl = await modelerRef.current!;
    const canvas = mdl.get('canvas');
    const cur = canvas.zoom();
    const c = canvas.getContainer();
    canvas.zoom(Math.max(0.2, cur / 1.2), {
      x: c.clientWidth / 2,
      y: c.clientHeight / 2,
    });
  }, []);

  // Ctrl/Cmd + S
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleExportBpmn();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleExportBpmn]);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
        border: '1px solid',
        borderColor: 'grey.200',
        borderRadius: 1.5,
        bgcolor: 'common.white',
        color: 'black',
        overflow: 'hidden',
      }}
    >
      {/* Layout with two columns: left = canvas, right = properties panel */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 320px',
          height: '100%',
          color: 'black',
        }}
      >
        {/* Canvas */}
        <Box ref={canvasRef} />

        {/* Properties Panel */}
        <Box
          ref={propsPanelRef}
          // The .bio-properties-panel class is applied by bpmn-js-properties-panel
          className="bio-properties-panel-container"
          sx={{
            borderLeft: '1px solid',
            borderColor: 'grey.200',
            backgroundColor: '#fafafa',
            overflow: 'auto',
          }}
        />
      </Box>

      {/* TOOLBARS (Bottom-Left) */}
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        sx={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          zIndex: 10,
          flexWrap: 'wrap',
        }}
      >
        {/* Actions */}
        <Paper
          elevation={4}
          sx={{
            borderRadius: 5,
            px: 1.5,
            py: 0.75,
            bgcolor: 'rgba(245,245,245,0.95)',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Open BPMN file">
              <Button
                component="label"
                variant="text"
                size="small"
                sx={{ minWidth: 0, px: 1, borderRadius: '50%' }}
              >
                <FolderOpenIcon fontSize="small" />
                <input
                  type="file"
                  accept=".bpmn,.xml"
                  hidden
                  onChange={handleFileInputChange}
                />
              </Button>
            </Tooltip>

            <Tooltip title="New Diagram">
              <IconButton size="small" onClick={handleNew}>
                <AddCircleOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Download BPMN file">
              <IconButton size="small" onClick={handleExportBpmn}>
                <SimCardDownloadIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Export SVG">
              <IconButton size="small" onClick={handleExportSVG}>
                <ImageIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Export PDF">
              <IconButton size="small" onClick={handleExportPDF}>
                <PictureAsPdfIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Save to Server">
              <Box component="span">
                <IconButton
                  size="small"
                  onClick={handleSaveToServer}
                  disabled={saving}
                >
                  {saving ? (
                    <CircularProgress size={16} />
                  ) : (
                    <SaveIcon fontSize="small" />
                  )}
                </IconButton>
              </Box>
            </Tooltip>
          </Stack>
        </Paper>

        {/* Zoom group */}
        <Paper
          elevation={4}
          sx={{
            borderRadius: 5,
            px: 1.5,
            py: 0.75,
            bgcolor: 'rgba(245,245,245,0.95)',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Fit View">
              <IconButton size="small" onClick={handleFitView}>
                <CenterFocusStrongIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            <Tooltip title="Zoom Out">
              <IconButton size="small" onClick={handleZoomOut}>
                <ZoomOutIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Zoom In">
              <IconButton size="small" onClick={handleZoomIn}>
                <ZoomInIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Paper>
      </Stack>

      {/* Error mini banner */}
      {loadErr && (
        <Alert
          severity="error"
          sx={{
            position: 'absolute',
            left: 16,
            top: 16,
          }}
        >
          Failed to load bpmn-js: {loadErr}
        </Alert>
      )}
    </Box>
  );
});

export default BpmnEditor;
