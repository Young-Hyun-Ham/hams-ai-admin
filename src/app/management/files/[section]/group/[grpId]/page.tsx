'use client';

// ----------------------------------------------------------------------
// IMPORTS
// ----------------------------------------------------------------------
import { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';

// UI Components (Material UI)
import {
  Box,
  Typography,
  IconButton,
  Checkbox,
  FormControlLabel,
  Button,
  FormControl,
  RadioGroup,
  Radio,
  Collapse,
  TextField,
} from '@mui/material';
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { useTranslation } from 'react-i18next';

// Custom Components
import Sidebar from '../../../components/SideBarMenuUploadFile';
import ActionBar from '../../../components/ActionBar';
import FileCardSection from '../../../components/FileCardSection';
import FileDropZone from '../../../components/FileDropZone';
import StatusChip from '../../../components/StatusChip';
import AddGroupDialog from '../../../components/AddGroupDialog';
import FilePreviewDialog from '../../../components/FilePreviewDialog';

import { useSideBarFilesStore } from '@/lib/store/filesStore';
import SegmentedTabs from '@/components/common/SegmentedTabs';

// Logic & Types
import { OriginalDocumentFile } from '@/lib/types/document';
import { DocumentService } from '@/lib/api/services/documentService';
import { COLORS } from '@/lib/constants/color';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

// [IMPORT useAlert]
import useAlert from '@/lib/hooks/useAlert';
import { AlertType } from '@/lib/types/common';
import FooterArea from '@/components/common/FooterArea';
import SectionArea from '@/components/common/SectionArea';

// ----------------------------------------------------------------------
// HELPER COMPONENT: Conflict Radio Body
// ----------------------------------------------------------------------
const ConflictRadioBody = ({
  message,
  itemName,
  onChange,
}: {
  message: React.ReactNode;
  itemName: string;
  onChange: (val: 'replace' | 'keep') => void;
}) => {
  const [value, setValue] = useState<'replace' | 'keep'>('replace');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value as 'replace' | 'keep';
    setValue(newVal);
    onChange(newVal);
  };

  return (
    <Box>
      <Typography variant="body1" sx={{ color: COLORS.text.primary, mb: 2 }}>
        {message}
      </Typography>
      <FormControl component="fieldset">
        <RadioGroup
          value={value}
          onChange={handleChange}
          name="conflict-radio-group"
        >
          <FormControlLabel
            value="replace"
            control={<Radio />}
            label={
              <Typography sx={{ color: COLORS.text.primary }}>
                Replace existing {itemName}
              </Typography>
            }
          />
          <FormControlLabel
            value="keep"
            control={<Radio />}
            label={
              <Typography sx={{ color: COLORS.text.primary }}>
                Keep both {itemName}s
              </Typography>
            }
          />
        </RadioGroup>
      </FormControl>
    </Box>
  );
};

// ----------------------------------------------------------------------
// COMPONENT: GroupDetailPage
// ----------------------------------------------------------------------
export default function GroupDetailPage() {
  // --- Hooks & Navigation ---
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();

  const grpId = params.grpId as string;
  const section = params.section as string;
  const grpNm = searchParams.get('grpNm') || '';
  const grpSts = searchParams.get('grpSts') || '';
  const stream = searchParams.get('stream') || '';
  const module = searchParams.get('module') || '';
  const getSidebarTitle = function (value: any) {
    switch (value) {
      case 'ui':
        return 'UI';
      case 'manual':
        return 'Manual';
      case 'process':
        return 'Process';
      default:
        return 'Unknown';
    }
  };
  const sidebarTitle = getSidebarTitle(section);
  const { setMenuType, setStream, setModule } = useSideBarFilesStore();

  // [HOOK] useAlert
  const { showSnackbar, showConfirm } = useAlert();

  // ----------------------------------------------------------------------
  // STATE MANAGEMENT
  // ----------------------------------------------------------------------

  // Data States
  const [files, setFiles] = useState<OriginalDocumentFile[]>([]);
  const [totalFiles, setTotalFiles] = useState(0);
  const [loading, setLoading] = useState(false);
  const [nameButtonFooter, setNameButtonFooter] = useState('Next');
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [filterMode, setFilterMode] = useState<
    'none' | 'favorite' | 'recent' | 'myUploads'
  >('none');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [isPersonalPrompt, setIsPersonalPromptExpanded] = useState(true);
  const [promptText, setPromptText] = useState('');

  // UI States
  const [activeTab, setActiveTab] = useState('fileUploads');
  const [showDropOverlay, setShowDropOverlay] = useState(false);
  const dragCounter = useRef(0);

  // [REF] Conflict Selection
  const conflictOptionRef = useRef<'replace' | 'keep'>('replace');

  // Rename Dialog State (Only relevant dialog state left)
  const [fileDialog, setFileDialog] = useState<{
    open: boolean;
    targetFile: OriginalDocumentFile | null;
  }>({
    open: false,
    targetFile: null,
  });

  // Preview file
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    file: OriginalDocumentFile | null;
    url: string | null;
  }>({
    open: false,
    file: null,
    url: null,
  });

  // ----------------------------------------------------------------------
  // EFFECTS
  // ----------------------------------------------------------------------
  useEffect(() => {
    setSelectedFileIds([]);
    if (activeTab === 'chunking') {
      setNameButtonFooter('Save');
    } else {
      setNameButtonFooter('Next');
    }
  }, [activeTab]);

  useEffect(() => {
    if (grpId) loadFiles();
    if (section) setMenuType(section);
  }, [grpId, section, setMenuType]);

  // Sync URL params to store for Sidebar selection
  useEffect(() => {
    if (stream) setStream(stream);
    if (module) setModule(module);
  }, [stream, module, setStream, setModule]);

  useEffect(() => {
    try {
      const storageData = localStorage.getItem('auth-storage');
      if (storageData) {
        const parsedData = JSON.parse(storageData);
        const userId = parsedData?.state?.user?.id;
        if (userId) setCurrentUserId(userId);
      }
    } catch (error) {
      console.error('Failed to parse auth-storage', error);
    }
  }, []);

  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current++;
      const hasFiles = Array.from(e.dataTransfer?.items || []).some(
        (item) => item.kind === 'file',
      );
      if (hasFiles) setShowDropOverlay(true);
    };
    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current--;
      if (dragCounter.current === 0) setShowDropOverlay(false);
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter.current = 0;
      setShowDropOverlay(false);
    };
    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  // ----------------------------------------------------------------------
  // HELPER FUNCTIONS
  // ----------------------------------------------------------------------

  const showToast = (msg: string, severity: AlertType = 'success') => {
    showSnackbar(severity, msg);
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const renameDocument = (fileName: string): string => {
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1) return `${fileName}(1)`;
    const stem = fileName.substring(0, lastDotIndex);
    const ext = fileName.substring(lastDotIndex);
    return `${stem}(1)${ext}`;
  };

  const getCopyFileName = (fileName: string): string => {
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1) return `${fileName}_copy(1)`;
    const stem = fileName.substring(0, lastDotIndex);
    const ext = fileName.substring(lastDotIndex);
    return `${stem}_copy(1)${ext}`;
  };

  const renameFileObject = (file: File): File => {
    const name = file.name;
    const lastDotIndex = name.lastIndexOf('.');
    let newName = '';
    if (lastDotIndex === -1) {
      newName = `${name}(1)`;
    } else {
      const stem = name.substring(0, lastDotIndex);
      const ext = name.substring(lastDotIndex);
      newName = `${stem}(1)${ext}`;
    }
    return new File([file], newName, {
      type: file.type,
      lastModified: file.lastModified,
    });
  };

  const getAcceptedFileTypes = () => {
    if (section === 'ui') return '.png, .jpg, .jpeg, .gif, .svg, .html';
    return undefined;
  };

  const isValidExtension = (fileName: string): boolean => {
    if (section !== 'ui') return true;
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const validExts = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'html'];
    return validExts.includes(ext);
  };

  const handleTextSearch = (searchValue: string) =>
    setClientSearchTerm(searchValue);
  const handleClickMyUploads = () =>
    setFilterMode((prev) => (prev === 'myUploads' ? 'none' : 'myUploads'));
  const handleClickRecent = () =>
    setFilterMode((prev) => (prev === 'recent' ? 'none' : 'recent'));

  const handleSidebarClick = (str: string, mdl: string) => {
    router.push(
      `/management/files/${section}?stream=${encodeURIComponent(
        str,
      )}&module=${encodeURIComponent(mdl)}`,
    );
  };

  // --- CONFLICT FLOW ---
  const handleConflictFlow = async ({
    title,
    message,
    itemName,
    onReplace,
    onKeep,
    onCancel,
  }: {
    title: string;
    message: React.ReactNode;
    itemName: string;
    onReplace: () => Promise<void>;
    onKeep: () => Promise<void>;
    onCancel?: () => void;
  }) => {
    conflictOptionRef.current = 'replace';
    const isConfirmed = await showConfirm(
      title,
      <ConflictRadioBody
        message={message}
        itemName={itemName}
        onChange={(val) => (conflictOptionRef.current = val)}
      />,
      'OK',
    );

    if (isConfirmed) {
      if (conflictOptionRef.current === 'replace') {
        await onReplace();
      } else {
        await onKeep();
      }
    } else {
      if (onCancel) onCancel();
    }
  };

  // ----------------------------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------------------------
  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await DocumentService.getGroupById(grpId);
      setFiles(res.files);
      setTotalFiles(res.totalFiles);
    } catch (err) {
      console.error('Failed to load files:', err);
      showToast('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Group Actions (Delete, Ungroup)
  // ----------------------------------------------------------------------

  const handleClickDeleteGroup = async () => {
    const isConfirmed = await showConfirm(
      'Delete Group',
      <span>
        The chunks created in this group will also be deleted.
        <br />
        Are you sure you want to delete it?
      </span>,
      'Delete',
    );

    if (isConfirmed) {
      if (!grpId) return;
      setLoading(true);
      try {
        if (sidebarTitle === 'Process') {
          showToast('Group cannot delete!', 'warning');
        } else {
          await DocumentService.manageGroup({ delete: [grpId] });
          showToast('Group deleted successfully!', 'success');
          setTimeout(() => {
            router.refresh();
            router.back();
          }, 1000);
        }
      } catch (error) {
        console.error('Delete error:', error);
        showToast('Failed to delete group.', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleClickUnGroup = async () => {
    const isConfirmed = await showConfirm(
      'Ungroup',
      <span>
        Are you sure you want to turn off this group?
        <br />
        All associated chunks will be deleted, but the original files will be
        kept individually.
      </span>,
      'UNGROUP',
    );

    if (isConfirmed) {
      if (!grpId) return;
      setLoading(true);
      try {
        await DocumentService.unGroupById(grpId);
        showToast('Group ungrouped successfully!', 'success');
        setTimeout(() => {
          router.refresh();
          router.back();
        }, 1000);
      } catch (error) {
        console.error(error);
        showToast('Failed to ungroup group', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: File Actions (Favorite, Download, Delete, Remove, Select)
  // ----------------------------------------------------------------------
  const now = new Date();
  const visibleChunkFiles = files.filter((f) => f.status === 'New');
  const totalItems = visibleChunkFiles.length;
  const totalSelected = selectedFileIds.length;
  const isAllSelected = totalItems > 0 && totalSelected === totalItems;
  const isIndeterminate = totalSelected > 0 && totalSelected < totalItems;

  const filteredFiles = files.filter((f) => {
    if (filterMode === 'recent') {
      if (f.status !== 'New') return false;
      const hours =
        (now.getTime() - new Date(f.creDate).getTime()) / (1000 * 60 * 60);
      return hours <= 72;
    }
    if (activeTab === 'chunking') return f.status === 'New';
    if (filterMode === 'myUploads') return f.owner === currentUserId;
    if (clientSearchTerm.trim()) {
      const term = clientSearchTerm.toLowerCase().trim();
      return f.fileName?.toLowerCase().includes(term);
    }
    return true;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked)
      setSelectedFileIds(visibleChunkFiles.map((f) => f.fileId));
    else setSelectedFileIds([]);
  };

  const handleToggleFileSelect = (id: string, checked: boolean) => {
    setSelectedFileIds((prev) => {
      if (checked) return Array.from(new Set([...prev, id]));
      else return prev.filter((fid) => fid !== id);
    });
  };

  const handleToggleFavorite = (fileId: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.fileId === fileId ? { ...f, favorite: !f.favorite } : f,
      ),
    );
  };

  async function handleDownloadFile(
    fileId: string,
    fileName: string,
  ): Promise<void> {
    try {
      showToast('Downloading...', 'info');
      const res: any = await DocumentService.downloadFile(fileId);
      const blob = res instanceof Blob ? res : res.data;
      if (!blob) throw new Error('File content is empty');
      downloadBlob(blob, fileName);
    } catch (err) {
      console.error('Download failed', err);
      showToast('Failed to download file', 'error');
    }
  }

  const handleDeleteFileClick = async (file: OriginalDocumentFile) => {
    const isConfirmed = await showConfirm(
      'Delete File',
      <span>Are you sure you want to delete this file?</span>,
      'Delete',
    );

    if (isConfirmed) {
      setLoading(true);
      try {
        if (sidebarTitle === 'Process') {
          showToast('File cannot delete!', 'warning');
        } else {
          await DocumentService.manageFiles({ delete: [file.fileId] });
          showToast('File deleted successfully', 'success');
          await loadFiles();
        }
      } catch (e) {
        console.error(e);
        showToast('Failed to delete file', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------------------------
  // LOGIC: RENAME & COPY FILE (With Conflict Check)
  // ----------------------------------------------------------------------

  const handleRenameFileClick = (file: OriginalDocumentFile) => {
    setFileDialog({ open: true, targetFile: file });
  };

  const handleSaveRenameFile = async (newName: string) => {
    const { targetFile } = fileDialog;
    if (!targetFile) return;
    if (newName === targetFile.fileName) {
      setFileDialog((prev) => ({ ...prev, open: false }));
      return;
    }

    setLoading(true);
    try {
      const existingId = await DocumentService.checkFileNameExists(newName);
      if (existingId && existingId !== targetFile.fileId) {
        setLoading(false);
        await handleConflictFlow({
          title: 'File Already Exists',
          itemName: 'file',
          message: (
            <>
              A file named <b>{newName}</b> already exists.
            </>
          ),
          onReplace: async () => {
            if (existingId)
              await DocumentService.manageFiles({ delete: [existingId] });
            await executeRenameFile(targetFile.fileId, newName);
          },
          onKeep: async () => {
            const nextName = renameDocument(newName);
            await executeRenameFile(targetFile.fileId, nextName);
          },
        });
        setFileDialog((prev) => ({ ...prev, open: false }));
        return;
      }
      await executeRenameFile(targetFile.fileId, newName);
      setFileDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      console.error(error);
      showToast('Failed to check file name', 'error');
      setLoading(false);
    }
  };

  const executeRenameFile = async (fileId: string, newName: string) => {
    setLoading(true);
    try {
      await DocumentService.manageFiles({
        update: [{ fil_id: fileId, orig_fil_nm: newName, fil_grp_id: grpId }],
      });
      showToast('File renamed successfully!', 'success');
      await loadFiles();
    } catch (error) {
      showToast('Failed to rename file', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyFileClick = async (file: OriginalDocumentFile) => {
    const newName = getCopyFileName(file.fileName);
    setLoading(true);
    try {
      const existingId = await DocumentService.checkFileNameExists(newName);
      if (existingId) {
        setLoading(false);
        await handleConflictFlow({
          title: 'File Already Exists',
          itemName: 'file',
          message: (
            <>
              A file named <b>{newName}</b> already exists.
            </>
          ),
          onReplace: async () => {
            if (existingId)
              await DocumentService.manageFiles({ delete: [existingId] });
            await executeCopyFile(file, newName);
          },
          onKeep: async () => {
            const nextName = renameDocument(newName);
            await executeCopyFile(file, nextName);
          },
        });
        return;
      }
      await executeCopyFile(file, newName);
    } catch (error) {
      console.error(error);
      showToast('Error checking file name', 'error');
      setLoading(false);
    }
  };

  const executeCopyFile = async (
    file: OriginalDocumentFile,
    targetName: string,
  ) => {
    setLoading(true);
    try {
      await DocumentService.manageFiles({
        create: [
          {
            src_fil_id: file.fileId,
            orig_fil_nm: targetName,
            fil_grp_id: grpId,
            strm_cd: file.strmCd,
            mod_cd: file.modCd,
            docu_fil_ctgy_cd: file.docCtgyCd,
            pgm_nm: file.pgmNm,
            orig_fil_des: file.description,
            t_cd: file.tCd || null,
            orig_fil_cntn_tp: file.origFilCntnTp,
            fil_read_yn: file.status === 'Chunked' ? 'Y' : 'N',
            docu_fil_tp_cd: file.docTpCd,
          },
        ],
        update: [],
        delete: [],
      });
      showToast(`File copied successfully!`, 'success');
      await loadFiles();
    } catch (error) {
      showToast('Failed to copy file', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: ADD FILE (UPLOAD) & QUEUE
  // ----------------------------------------------------------------------

  const checkProgramIdValid = async (fileName: string): Promise<boolean> => {
    if (section !== 'ui') return true;
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
    try {
      const items = await DocumentService.getNxPgmManagement(nameWithoutExt);
      return items && items.length > 0;
    } catch (error) {
      console.error('Check program failed', error);
      return false;
    }
  };

  const executeUpload = async (filesToUpload: File[]) => {
    setLoading(true);
    try {
      const mappedFiles: OriginalDocumentFile[] = filesToUpload.map(
        (file, index) => ({
          fileId: `LOCAL-${Date.now()}-${index}`,
          fileName: file.name,
          fileSize: file.size,
          creDate: new Date().toISOString(),
          status: 'New',
          favorite: false,
          grpId: grpId,
          owner: 'Me',
          rawFile: file,
        }),
      );

      await DocumentService.uploadFiles(mappedFiles);
      showToast(
        `Uploaded ${filesToUpload.length} files successfully!`,
        'success',
      );
      await loadFiles();
    } catch (error) {
      console.error('Upload error:', error);
      showToast('Failed to upload files.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const processUploadQueue = async (
    currentFile: File | undefined,
    remainingFiles: File[],
    validFiles: File[],
  ) => {
    if (!currentFile) {
      if (validFiles.length > 0) await executeUpload(validFiles);
      return;
    }

    try {
      const existingId = await DocumentService.checkFileNameExists(
        currentFile.name,
      );
      if (existingId) {
        await handleConflictFlow({
          title: 'File Already Exists',
          itemName: 'file',
          message: (
            <>
              A file named <b>{currentFile.name}</b> already exists.
            </>
          ),
          onReplace: async () => {
            try {
              await DocumentService.manageFiles({ delete: [existingId] });
              processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
                ...validFiles,
                currentFile,
              ]);
            } catch (error) {
              processUploadQueue(
                remainingFiles[0],
                remainingFiles.slice(1),
                validFiles,
              );
            }
          },
          onKeep: async () => {
            const renamed = renameFileObject(currentFile);
            processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
              ...validFiles,
              renamed,
            ]);
          },
          onCancel: () => {
            processUploadQueue(
              remainingFiles[0],
              remainingFiles.slice(1),
              validFiles,
            );
          },
        });
      } else {
        processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
          ...validFiles,
          currentFile,
        ]);
      }
    } catch (error) {
      console.error('Validation error', error);
      processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
        ...validFiles,
        currentFile,
      ]);
    }
  };

  const processAndUploadFiles = async (incomingFiles: File[]) => {
    if (incomingFiles.length > 10)
      showToast('Max 10 files at a time.', 'warning');
    const filesToCheck = incomingFiles.slice(0, 10);
    if (filesToCheck.length === 0) return;

    const validExtFiles: File[] = [];
    filesToCheck.forEach((f) => {
      if (isValidExtension(f.name)) validExtFiles.push(f);
      else showToast(`File type not allowed for UI: ${f.name}`, 'error');
    });

    if (validExtFiles.length === 0) return;

    if (section === 'ui') {
      setLoading(true);
      try {
        const checkResults = await Promise.all(
          validExtFiles.map(async (file) => {
            const isValid = await checkProgramIdValid(file.name);
            return { file, isValid };
          }),
        );

        const compliantFiles = checkResults
          .filter((r) => r.isValid)
          .map((r) => r.file);
        const nonCompliantCount = checkResults.filter((r) => !r.isValid).length;

        if (nonCompliantCount > 0) {
          const isConfirmed = await showConfirm(
            'Program ID Mismatch',
            <Typography variant="body1" sx={{ color: COLORS.text.primary }}>
              <span style={{ color: COLORS.primary.main }}>
                [{nonCompliantCount}]
              </span>
              files do not match the required Program ID naming convention.
              <br />
              Would you like to proceed with the upload anyway?
            </Typography>,
            'UPLOAD COMPLIANT',
          );

          if (isConfirmed) {
            if (compliantFiles.length > 0) {
              processUploadQueue(
                compliantFiles[0],
                compliantFiles.slice(1),
                [],
              );
            } else {
              showToast('No valid files to upload after filtering.', 'info');
              setLoading(false);
            }
          } else {
            setLoading(false);
          }
          return;
        }
        processUploadQueue(compliantFiles[0], compliantFiles.slice(1), []);
      } catch (error) {
        console.error(error);
        showToast('Validation failed', 'error');
        setLoading(false);
      }
    } else {
      processUploadQueue(validExtFiles[0], validExtFiles.slice(1), []);
    }
  };

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      processAndUploadFiles(selectedFiles);
    }
    e.target.value = '';
  };

  const handleDropFiles = (filesDropped: File[]) => {
    processAndUploadFiles(filesDropped);
  };

  // ----------------------------------------------------------------------
  // HANDLERS: PREVIEW FILE
  // ----------------------------------------------------------------------
  const handlePreviewFile = (file: OriginalDocumentFile) => {
    if (!file.thumbNail) {
      showToast('No preview available for this file.', 'warning');
      return;
    }
    setPreviewState({ open: true, file: file, url: file.thumbNail });
  };

  const handleClosePreview = () =>
    setPreviewState({ open: false, file: null, url: null });

  // ----------------------------------------------------------------------
  // HANDLERS: BUTTON FOOTER
  // ----------------------------------------------------------------------
  const handleFooterButtonClick = () => {
    if (activeTab === 'fileUploads') {
      setActiveTab('chunking');
      setNameButtonFooter('Save');
      return;
    }
    // Next logic...
  };

  // ----------------------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------------------
  return (
    <>
      <AppLoadingOverlay loading={loading} />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          bgcolor: COLORS.common,
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        }}
      >
        {/* ROW 1: Header Tabs */}
        <Box
          sx={{
            p: 1,
            borderBottom: '1px solid #E5E7EB',
            bgcolor: COLORS.common,
            zIndex: 10,
          }}
        >
          <SegmentedTabs
            value={activeTab}
            onChange={(val) => setActiveTab(val)}
            ariaLabel="Section Tabs"
            items={[
              { value: 'fileUploads', label: t('File Uploads') },
              { value: 'chunking', label: t('Chunking') },
            ]}
          />
        </Box>

        <SectionArea
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flex: 1,
              bgcolor: COLORS.grey[50],
              minHeight: 0,
            }}
          >
            <Box
              sx={{
                width: 350,
                borderRight: '1px solid #E5E7EB',
                bgcolor: COLORS.common,
                overflowY: 'auto',
                overflowX: 'hidden',
                pointerEvents: 'none',
                opacity: 0.6,
                filter: 'grayscale(1)',
                userSelect: 'none',
                display: activeTab === 'fileUploads' ? 'block' : 'none',
              }}
            >
              <Sidebar
                title={sidebarTitle}
                onMenuClick={(str, mdl, isLeaf) => {
                  if (isLeaf) {
                    handleSidebarClick(str, mdl);
                  }
                }}
              />
            </Box>

            {/* ROW 2: SIDEBAR | CONTENT */}
            {activeTab === 'fileUploads' ? (
              <Box
                sx={{
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: COLORS.grey[50],
                }}
              >
                <Box
                  sx={{
                    p: 2,
                    pb: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton onClick={() => router.back()}>
                      <ArrowBackIcon />
                    </IconButton>
                    <StatusChip status={grpSts} />
                    <Typography
                      variant="h6"
                      fontWeight={800}
                      sx={{ color: COLORS.text.primary }}
                    >
                      {grpNm}
                    </Typography>
                    <IconButton size="small">
                      <StarOutlineIcon
                        sx={{ fontSize: 22, color: COLORS.grey[400] }}
                      />
                    </IconButton>
                  </Box>
                  <ActionBar
                    mode="detail"
                    filterMode={filterMode}
                    onSearch={handleTextSearch}
                    disabledAdd={false}
                    onUnGroup={handleClickUnGroup}
                    onDeleteGroup={handleClickDeleteGroup}
                    onClickRecent={handleClickRecent}
                    onClickMyUploads={handleClickMyUploads}
                    onAddFile={() =>
                      document.getElementById('file-picker-detail')?.click()
                    }
                  />
                </Box>

                <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 3 }}>
                  <FileCardSection
                    files={filteredFiles}
                    total={totalFiles}
                    mode="detail"
                    tabActive={activeTab}
                    onToggleFavorite={handleToggleFavorite}
                    onDeleteFile={handleDeleteFileClick}
                    onDownloadFile={handleDownloadFile}
                    onRenameFile={handleRenameFileClick}
                    onCopyFile={handleCopyFileClick}
                    onClick={handlePreviewFile}
                  />
                </Box>
              </Box>
            ) : (
              <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                    pb: 1,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: COLORS.text.primary,
                    }}
                  >
                    {t('List of Files Requiring Chunking')}
                  </Typography>
                  <Box display="flex" alignItems="center">
                    <FormControlLabel
                      value="all"
                      control={
                        <Checkbox
                          size="small"
                          checked={isAllSelected}
                          indeterminate={isIndeterminate}
                          onChange={handleSelectAll}
                          sx={{
                            color: COLORS.blueGrey[300],
                            '&.Mui-checked': { color: COLORS.primary.dark },
                            '&.MuiCheckbox-indeterminate': {
                              color: COLORS.primary.dark,
                            },
                          }}
                        />
                      }
                      label={
                        <Typography
                          sx={{
                            fontSize: '14px',
                            color: COLORS.text.primary,
                            fontWeight: 500,
                          }}
                        >
                          {t('All')}
                        </Typography>
                      }
                      labelPlacement="end"
                      sx={{ mr: 0 }}
                    />
                  </Box>
                </Box>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      mb: 1,
                      mt: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: COLORS.text.primary,
                      }}
                    >
                      {t('File')}
                    </Typography>
                    <ArrowDropUpIcon
                      sx={{
                        fontSize: 22,
                        color: COLORS.text.primary,
                        mt: '1px',
                      }}
                    />
                  </Box>
                </Box>
                <FileCardSection
                  files={filteredFiles}
                  total={totalFiles}
                  mode="detail"
                  onDeleteFile={handleDeleteFileClick}
                  onDownloadFile={handleDownloadFile}
                  selectedIds={selectedFileIds}
                  onToggleSelect={handleToggleFileSelect}
                  tabActive={activeTab}
                  onRenameFile={handleRenameFileClick}
                  onCopyFile={handleCopyFileClick}
                />
                {/* ================= ADDITIONAL PROMPT SECTION ================= */}
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box
                    onClick={() =>
                      setIsPersonalPromptExpanded(!isPersonalPrompt)
                    }
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      mb: 1,
                      mt: 1,
                      '&:hover': { cursor: 'pointer' },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: COLORS.text.primary,
                      }}
                    >
                      {t('Personal Prompt')}
                    </Typography>
                    <ArrowDropUpIcon
                      sx={{
                        fontSize: 22,
                        color: COLORS.text.primary,
                        mt: '1px',
                        transform: isPersonalPrompt
                          ? 'rotate(0deg)'
                          : 'rotate(180deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </Box>
                </Box>

                <Collapse in={isPersonalPrompt} timeout="auto" unmountOnExit>
                  <TextField
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    multiline
                    minRows={20}
                    fullWidth
                  />
                </Collapse>
              </Box>
            )}
          </Box>
        </SectionArea>
      </Box>

      {/* Footer Actions */}
      <FooterArea>
        <Button
          variant="contained"
          sx={{
            borderRadius: '99px',
            px: 4,
            bgcolor: COLORS.primary.main,
            color: COLORS.warning.contrastText,
            fontWeight: 500,
            boxShadow: 'none',
            textTransform: 'capitalize',
            '&:hover': { bgcolor: COLORS.warning.states.hover },
          }}
          onClick={() => handleFooterButtonClick()}
        >
          {t(nameButtonFooter)}
        </Button>
      </FooterArea>

      {/* --- DIALOGS (REMAINING) --- */}

      {/* Rename File Dialog */}
      <AddGroupDialog
        open={fileDialog.open}
        mode="rename"
        initialName={fileDialog.targetFile?.fileName || ''}
        onClose={() => setFileDialog({ ...fileDialog, open: false })}
        onSave={handleSaveRenameFile}
        customTitle="Rename File"
        customButtonLabel="Save"
      />

      {/* DropZone */}
      <FileDropZone visible={showDropOverlay} onFiles={handleDropFiles} />

      <input
        id="file-picker-detail"
        type="file"
        hidden
        multiple
        accept={getAcceptedFileTypes()}
        onChange={handleSelectFiles}
      />

      <FilePreviewDialog
        open={previewState.open}
        file={previewState.file}
        url={previewState.url}
        onClose={handleClosePreview}
        onDownload={() => {
          if (previewState.file)
            handleDownloadFile(
              previewState.file.fileId,
              previewState.file.fileName,
            );
        }}
      />
    </>
  );
}
