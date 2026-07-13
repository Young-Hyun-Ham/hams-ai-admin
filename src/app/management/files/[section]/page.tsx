'use client';

// ----------------------------------------------------------------------
// IMPORTS
// ----------------------------------------------------------------------
import { useEffect, useRef, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';

// UI Components (Material UI)
import {
  Box,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Collapse,
  Radio,
  RadioGroup,
  FormControl,
  TextField,
} from '@mui/material';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';

// Custom Components
import { useTranslation } from 'react-i18next';

import Sidebar from '../components/SideBarMenuUploadFile';
import ActionBar from '../components/ActionBar';
import GroupCardSection from '../components/GroupCardSection';
import FileCardSection from '../components/FileCardSection';
import FileDropZone from '../components/FileDropZone';
import AddGroupDialog, { GroupDialogMode } from '../components/AddGroupDialog';
import FilePreviewDialog from '../components/FilePreviewDialog';

import useAlert from '@/lib/hooks/useAlert';
import SegmentedTabs from '@/components/common/SegmentedTabs';

// Logic & Types
import {
  OriginalFileGroup,
  OriginalDocumentFile,
  FileFilterState,
} from '@/lib/types/document';
import { DocumentService } from '@/lib/api/services/documentService';
import { COLORS } from '@/lib/constants/color';
import { useSideBarFilesStore } from '@/lib/store/filesStore';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { AlertType } from '@/lib/types/common';
import FooterArea from '@/components/common/FooterArea';
import SectionArea from '@/components/common/SectionArea';

// ----------------------------------------------------------------------
// COMPONENT: CONFLICT RADIO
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
// COMPONENT: FileManagement
// ----------------------------------------------------------------------
export default function FileManagement() {
  // --- Hooks & Navigation ---
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const section = params.section as string;
  const streamParam = searchParams.get('stream') || '';
  const moduleParam = searchParams.get('module') || '';
  const getSidebarTitle = function (value: string) {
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
  const { savedFilter, setSavedFilter, setMenuType, setStream, setModule } =
    useSideBarFilesStore();
  // --- Constants ---
  const ITEMS_PER_PAGE = 8;
  const { t } = useTranslation(); // i18n

  // ----------------------------------------------------------------------
  // STATE MANAGEMENT
  // ----------------------------------------------------------------------

  // Data States
  const { showSnackbar, showConfirm } = useAlert();
  const conflictOptionRef = useRef<'replace' | 'keep'>('replace');
  const [groups, setGroups] = useState<OriginalFileGroup[]>([]);
  const [files, setFiles] = useState<OriginalDocumentFile[]>([]);
  const [totalGroups, setTotalGroups] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Expand/Collapse Sections (Group/File/Personal Prompt)
  const [isGroupExpanded, setIsGroupExpanded] = useState(true);
  const [isFileExpanded, setIsFileExpanded] = useState(true);
  const [isPersonalPrompt, setIsPersonalPromptExpanded] = useState(true);
  const [promptText, setPromptText] = useState('');

  // Pagination & Filtering
  const [groupPage, setGroupPage] = useState(1);
  const [filePage, setFilePage] = useState(1);
  const [filter, setFilter] = useState<FileFilterState>({
    stream: streamParam,
    module1: moduleParam,
    flg_ctgy_cd:
      section === 'manual' ? 'MAN' : section === 'ui' ? 'UIC' : 'SOP',
    fileType: '',
    pageTitle: '',
    search: '',
  });
  const statusMap: Record<string, string> = {
    New: 'N',
    Processing: 'P',
    Success: 'S',
    Fail: 'F',
    Waiting: 'W',
  };
  const [filterMode, setFilterMode] = useState<
    'none' | 'favorite' | 'recent' | 'myUploads'
  >('none');
  const [activeTab, setActiveTab] = useState('fileUploads');
  const isLeafSelected = !!(savedFilter?.stream && savedFilter?.module1);

  // Handle Search
  const [clientSearchTerm, setClientSearchTerm] = useState('');

  // Selection & Grouping Mode
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [isGroupingMode, setIsGroupingMode] = useState(false);
  const [groupSelectOrder, setGroupSelectOrder] = useState<string[]>([]);

  // UI Interaction States
  const [showDropOverlay, setShowDropOverlay] = useState(false);
  const dragCounter = useRef(0);
  const [uploadFiles, setUploadFiles] = useState<OriginalDocumentFile[]>([]);
  const [nameButtonFooter, setNameButtonFooter] = useState('Next');

  // Removed local toast state in favor of showSnackbar

  // --- Dialog States ---
  // Keep AddGroupDialog state as it has complex form inputs
  const [groupDialog, setGroupDialog] = useState<{
    open: boolean;
    mode: GroupDialogMode;
    targetGroup: OriginalFileGroup | null;
  }>({
    open: false,
    mode: 'create',
    targetGroup: null,
  });

  // Keep FileDialog (Rename) state as it has inputs
  const [fileDialog, setFileDialog] = useState<{
    open: boolean;
    targetFile: OriginalDocumentFile | null;
  }>({
    open: false,
    targetFile: null,
  });

  const [fileCopyConflict, setFileCopyConflict] = useState<{
    open: boolean;
    sourceFile: OriginalDocumentFile | null;
    targetName: string;
    conflictingId: string | null;
  }>({
    open: false,
    sourceFile: null,
    targetName: '',
    conflictingId: null,
  });

  const [groupConflict, setGroupConflict] = useState<{
    open: boolean;
    name: string;
    conflictingId: string | null;
    sourceGroup: OriginalFileGroup | null;
    action: 'create' | 'rename';
  }>({
    open: false,
    name: '',
    conflictingId: null,
    sourceGroup: null,
    action: 'create',
  });

  const [dropConflict, setDropConflict] = useState<{
    open: boolean;
    droppedFile: OriginalDocumentFile | null;
    conflictingId: string | null;
    targetGroup: { id: string; name: string } | null;
    pendingFiles: string[];
    processedPayload: any[];
  }>({
    open: false,
    droppedFile: null,
    conflictingId: null,
    targetGroup: null,
    pendingFiles: [],
    processedPayload: [],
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

  // Fetch Menu
  useEffect(() => {
    if (section) {
      const formattedType = getSidebarTitle(section);
      setMenuType(formattedType);

      // Reset local filter state when switching sections
      const defaultFlgCtgyCd =
        section === 'manual' ? 'MAN' : section === 'ui' ? 'UIC' : 'SOP';

      setFilter((prev) => ({
        ...prev,
        stream: streamParam,
        module1: moduleParam,
        flg_ctgy_cd: defaultFlgCtgyCd,
        search: '',
        fileType: '',
        pageTitle: '',
      }));
      setClientSearchTerm('');
    }
  }, [section, setMenuType, streamParam, moduleParam]);

  // Fetch data
  useEffect(() => {
    const currentFlgCtgyCd =
      section === 'manual' ? 'MAN' : section === 'ui' ? 'UIC' : 'SOP';
    if (
      savedFilter &&
      savedFilter.stream &&
      savedFilter.flg_ctgy_cd === currentFlgCtgyCd &&
      files.length === 0
    ) {
      fetchData(savedFilter, 1, 1);
    }
  }, [section, savedFilter, files.length]);

  // Get User ID from Local Storage
  useEffect(() => {
    try {
      const storageData = localStorage.getItem('auth-storage');
      if (storageData) {
        const parsedData = JSON.parse(storageData);
        const userId = parsedData?.state?.user?.id;
        if (userId) setCurrentUserId(userId);
      }
    } catch (error) {
      //console.error('Failed to parse auth-storage', error);
    }
  }, []);

  // Sync URL params to store for Sidebar selection
  useEffect(() => {
    if (streamParam) setStream(streamParam);
    if (moduleParam) setModule(moduleParam);
  }, [streamParam, moduleParam, setStream, setModule]);

  // Handle Tab Change & Selection Reset
  useEffect(() => {
    setSelectedGroupIds([]);
    setSelectedFileIds([]);
    if (activeTab === 'chunking') {
      setNameButtonFooter('Save');
    } else {
      setNameButtonFooter('Next');
    }
  }, [activeTab]);

  // Drag & Drop Event Listeners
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

  const showToast = (msg: string, severity: AlertType = 'warning') => {
    showSnackbar(severity, msg);
  };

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

  const sanitizeFilterToNull = (rawFilter: FileFilterState) => {
    const cleaned: any = { ...rawFilter };
    Object.keys(cleaned).forEach((key) => {
      const val = cleaned[key];
      if (val === 'all' || val === '') {
        cleaned[key] = null;
        return;
      }
    });
    return cleaned;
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

  const renameFile = (file: File): File => {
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

  const getNextGroupName = (name: string) => `${name}_(1)`;

  const isValidExtension = (fileName: string): boolean => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    if (section === 'ui') {
      const validExts = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'html'];
      return validExts.includes(ext);
    }
    return true;
  };

  const checkProgramIdValid = async (fileName: string): Promise<boolean> => {
    if (section !== 'ui') return true;
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));

    try {
      const res: any = await DocumentService.getNxPgmManagement(nameWithoutExt);
      if (res && res.length > 0) {
        return true;
      }
      return false;
    } catch (error) {
      //console.error('Check program failed', error);
      return false;
    }
  };

  // Get Accepted File Types based on Section
  const getAcceptedFileTypes = () => {
    if (section === 'ui') {
      return '.png, .jpg, .jpeg, .gif, .svg, .html';
    }
    return undefined;
  };

  // ----------------------------------------------------------------------
  // API DATA FETCHING
  // ----------------------------------------------------------------------

  const fetchData = async (
    filterParams?: FileFilterState,
    currGPage = groupPage,
    currFPage = filePage,
  ) => {
    setLoading(true);
    try {
      const activeFilter = filterParams || filter;
      const apiFilter = sanitizeFilterToNull(activeFilter);
      const res = await DocumentService.getDocuments(
        apiFilter,
        currGPage,
        ITEMS_PER_PAGE,
        currFPage,
        ITEMS_PER_PAGE,
      );

      setGroups(res.groups.items);
      setTotalGroups(res.groups.total);
      setFiles(res.files.items);
      setTotalFiles(res.files.total);

      if (filterParams) {
        setFilter(filterParams);
      }
    } catch (error) {
      //console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Selection & Filtering
  // ----------------------------------------------------------------------

  const handleClickMyUploads = () => {
    setFilterMode((prev) => (prev === 'myUploads' ? 'none' : 'myUploads'));
  };

  const handleTextSearch = (searchValue: string) => {
    setClientSearchTerm(searchValue);
  };

  const handleSidebarClick = (stream: string, module: string) => {
    const newFilter: FileFilterState = {
      ...filter,
      stream,
      module1: module,
      fileType: '',
      pageTitle: '',
      search: '',
    };
    setFilter(newFilter);
    setSavedFilter(newFilter);
    setClientSearchTerm('');
    setGroupPage(1);
    setFilePage(1);
    fetchData(newFilter, 1, 1);
    setActiveTab('fileUploads');
    setIsGroupingMode(false);
    setNameButtonFooter('Next');
  };

  const reloadAfterSave = () => {
    if (savedFilter) {
      setGroupPage(1);
      setFilePage(1);
      fetchData(savedFilter, 1, 1);
      setActiveTab('fileUploads');
      setIsGroupingMode(false);
      setNameButtonFooter('Next');
    }
  };

  const handleClickFavorite = () => {
    setFilterMode((prev) => (prev === 'favorite' ? 'none' : 'favorite'));
  };

  const handleClickRecent = () => {
    setFilterMode((prev) => (prev === 'recent' ? 'none' : 'recent'));
  };

  const handleToggleGroupSelect = (id: string, checked: boolean) => {
    setSelectedGroupIds((prev) => {
      if (checked) {
        return prev.includes(id) ? prev : [...prev, id];
      } else {
        return prev.filter((grpId) => grpId !== id);
      }
    });
  };

  const handleToggleFileSelect = (id: string, checked: boolean) => {
    setSelectedFileIds((prev) => {
      if (checked) {
        return Array.from(new Set([...prev, id]));
      } else {
        return prev.filter((fid) => fid !== id);
      }
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedGroupIds(visibleChunkGroups.map((g) => g.grpId));
      setSelectedFileIds(visibleChunkFiles.map((f) => f.fileId));
    } else {
      setSelectedGroupIds([]);
      setSelectedFileIds([]);
    }
  };

  const handleSelectOrder = (fileId: string) => {
    setGroupSelectOrder((prev) => {
      if (prev.includes(fileId)) return prev;
      return [...prev, fileId];
    });
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Actions (Group & File Basics)
  // ----------------------------------------------------------------------

  const handleGroupClick = (group: OriginalFileGroup) => {
    const query = new URLSearchParams();
    query.set('grpNm', group.grpName);
    query.set('grpSts', group.status);
    if (filter.stream) query.set('stream', filter.stream);
    if (filter.module1) query.set('module', filter.module1);

    router.push(
      `/management/files/${section}/group/${group.grpId}?${query.toString()}`,
    );
  };

  const handleToggleGroupFavorite = (grpId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.grpId === grpId ? { ...g, favorite: !g.favorite } : g,
      ),
    );
  };

  const handleToggleFileFavorite = (fileId: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.fileId === fileId ? { ...f, favorite: !f.favorite } : f,
      ),
    );
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Make Group & Footer Logic
  // ----------------------------------------------------------------------

  const handleStartMakeGroup = () => {
    setIsGroupingMode(true);
    setNameButtonFooter('Make a Group');
    setSelectedFileIds([]);
    setSelectedGroupIds([]);
  };

  const handleFooterButtonClick = () => {
    if (activeTab === 'fileUploads' && !isGroupingMode) {
      setActiveTab('chunking');
      setNameButtonFooter('Save');
      return;
    } else if (activeTab === 'fileUploads' && isGroupingMode) {
      if (selectedFileIds.length === 0) {
        showToast('Please select at least one file to group.', 'warning');
        return;
      }
      setGroupDialog({ open: true, mode: 'create', targetGroup: null });
    } else if (activeTab === 'chunking') {
      if (selectedFileIds.length > 0 || selectedGroupIds.length > 0) {
        executeSaveChunk();
      }
    } else {
      // Logic for Next button...
    }
  };

  const handleCancelGrouping = () => {
    setIsGroupingMode(false);
    setSelectedFileIds([]);
    setNameButtonFooter('Next');
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Delete
  // ----------------------------------------------------------------------

  const handleDeleteGroup = async (grpId: string) => {
    const isConfirmed = await showConfirm(
      'Delete Group',
      <span>Are you sure you want to delete this group?</span>,
      'Delete',
    );

    if (isConfirmed) {
      setLoading(true);
      try {
        if (sidebarTitle === 'Process') {
          showToast('Group cannot delete!', 'warning');
        } else {
          await DocumentService.manageGroup({ delete: [grpId] });
          await fetchData();
          showToast('Group deleted successfully!', 'success');
        }
      } catch (error) {
        //console.error(error);
        showToast('Failed to delete group', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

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
          await fetchData();
        }
      } catch (e) {
        //console.error(e);
        showToast('Failed to delete file', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Download
  // ----------------------------------------------------------------------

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
      //console.error('Download failed', err);
      showToast('Failed to download file', 'error');
    }
  }

  async function handleDownloadGroup(
    grpId: string,
    grpName: string,
  ): Promise<void> {
    try {
      showToast('Downloading...', 'info');
      const res: any = await DocumentService.downloadGroup(grpId);
      const blob = res instanceof Blob ? res : res.data;
      downloadBlob(blob, grpName);
    } catch (err) {
      //console.error('Download failed', err);
      showToast('Failed to download Group', 'error');
    }
  }

  // ----------------------------------------------------------------------
  // HANDLERS: Pagination
  // ----------------------------------------------------------------------

  const handleGroupViewMore = async () => {
    const nextPage = groupPage + 1;
    setLoading(true);
    const res = await DocumentService.getDocuments(
      sanitizeFilterToNull(filter),
      nextPage,
      ITEMS_PER_PAGE,
      filePage,
      ITEMS_PER_PAGE,
    );
    setGroups((prev) => {
      const map = new Map();
      [...prev, ...res.groups.items].forEach((item) => {
        map.set(item.grpId, item);
      });
      return Array.from(map.values());
    });
    setGroupPage(nextPage);
    setLoading(false);
  };

  const handleFileViewMore = async () => {
    const nextPage = filePage + 1;
    setLoading(true);
    const res = await DocumentService.getDocuments(
      sanitizeFilterToNull(filter),
      groupPage,
      ITEMS_PER_PAGE,
      nextPage,
      ITEMS_PER_PAGE,
    );
    setFiles((prev) => {
      const map = new Map();
      [...prev, ...res.files.items].forEach((item) => {
        map.set(item.fileId, item);
      });
      return Array.from(map.values());
    });
    setFilePage(nextPage);
    setLoading(false);
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Group Management (Create, Rename, Copy, Ungroup)
  // ----------------------------------------------------------------------

  const handleOpenCreateGroup = () => {
    setGroupDialog({ open: true, mode: 'create', targetGroup: null });
  };

  const handleOpenRenameGroup = (group: OriginalFileGroup) => {
    setGroupDialog({ open: true, mode: 'rename', targetGroup: group });
  };

  const handleOpenCopyDialog = async (group: OriginalFileGroup) => {
    const isConfirmed = await showConfirm(
      'Alert',
      <Typography
        variant="body1"
        sx={{
          color: COLORS.text.primary,
        }}
      >
        Adding the same group can affect the chunk.
        <br />
        Are you sure you want to copy it?
      </Typography>,
      'OK',
    );

    if (isConfirmed) {
      handleConfirmCopy(group);
    }
  };

  // --- LOGIC: Execute Rename ---
  const executeRenameGroup = async (groupId: string, newName: string) => {
    setLoading(true);
    try {
      await DocumentService.manageGroup({
        update: [{ id: groupId, name: newName }],
      });
      showToast(`Renamed to "${newName}" successfully!`, 'success');
      await fetchData();
      setGroupDialog((prev) => ({ ...prev, open: false }));
      setGroupConflict((prev) => ({ ...prev, open: false }));
    } catch (error) {
      //console.error(error);
      showToast('Rename failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC: Execute Save Group ---
  const executeSaveChunk = async () => {
    setLoading(true);
    try {
      const listGroups = selectedGroupIds.map((id) => ({ fil_id: id }));
      const listFiles = selectedFileIds.map((id) => ({ fil_id: id }));
      await DocumentService.saveChunk({
        update: [...listGroups, ...listFiles],
      });
      showToast(`Change status successfully!`, 'success');
      await reloadAfterSave();
    } catch (error) {
      //console.error(error);
      showToast('Save group failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC: Execute Create ---
  const executeCreateGroup = async (finalName: string) => {
    setLoading(true);
    try {
      const res: any = await DocumentService.manageGroup({
        create: [{ name: finalName }],
      });

      const newGroupId = res?.created?.[0]?.fil_grp_id;
      //console.log(`Created Group "${finalName}" with ID:`, newGroupId);

      if (isGroupingMode && newGroupId && selectedFileIds.length > 0) {
        const updatePayload = selectedFileIds.map((fid) => ({
          fil_id: fid,
          fil_grp_id: newGroupId,
        }));
        await DocumentService.manageFiles({
          create: [],
          update: updatePayload,
          delete: [],
        });
        showToast(
          `Group "${finalName}" created and ${selectedFileIds.length} files moved successfully!`,
          'success',
        );
      } else {
        showToast(`Group "${finalName}" created successfully!`, 'success');
      }

      await fetchData();
      if (isGroupingMode) {
        setIsGroupingMode(false);
        setSelectedFileIds([]);
        setNameButtonFooter('Next');
      }
      setGroupDialog((prev) => ({ ...prev, open: false }));
      setGroupConflict((prev) => ({ ...prev, open: false }));
    } catch (error) {
      //console.error('Execute Create Group Failed:', error);
      showToast('Failed to create group or move files', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- Handler: Save Group Action ---
  const handleGroupAction = async (name: string) => {
    const { mode, targetGroup } = groupDialog;
    setLoading(true);
    const showGroupConflict = async (
      existingId: string,
      onReplaceLogic: () => Promise<void>,
      onKeepLogic: () => Promise<void>,
    ) => {
      await handleConflictFlow({
        title: 'Group Already Exists',
        itemName: 'group',
        message: (
          <>
            A group named <b>{name}</b> already exists.
          </>
        ),
        onReplace: async () => {
          await DocumentService.manageGroup({ delete: [existingId] });
          await onReplaceLogic();
        },
        onKeep: async () => {
          await onKeepLogic();
        },
      });
    };

    if (mode === 'create') {
      try {
        const existingId = await DocumentService.checkGroupNameExists(name);
        if (existingId) {
          await showGroupConflict(
            existingId,
            async () => executeCreateGroup(name),
            async () => executeCreateGroup(getNextGroupName(name)),
          );
          setGroupDialog((prev) => ({ ...prev, open: false }));
          return;
        }
        await executeCreateGroup(name);
      } catch (error) {
        //console.error(error);
        showToast('Failed to create group', 'error');
        setLoading(false);
      }
    } else if (mode === 'rename' && targetGroup) {
      try {
        const existingId = await DocumentService.checkGroupNameExists(name);
        if (existingId && existingId !== targetGroup.grpId) {
          await showGroupConflict(
            existingId,
            async () => executeRenameGroup(targetGroup.grpId, name),
            async () =>
              executeRenameGroup(targetGroup.grpId, getNextGroupName(name)),
          );
          setGroupDialog((prev) => ({ ...prev, open: false }));
          return;
        }
        await executeRenameGroup(targetGroup.grpId, name);
      } catch (e) {
        //console.error(e);
        showToast('Failed to rename group', 'error');
        setLoading(false);
      }
    }
  };

  // --- Handler: Confirm Copy (Called after async confirm) ---
  const handleConfirmCopy = async (group: OriginalFileGroup | null) => {
    if (!group) return;
    const newName = `${group.grpName}_copy(1)`;

    setLoading(true);
    try {
      await DocumentService.manageGroup({ create: [{ name: newName }] });
      showToast(`Copied group to "${newName}" successfully!`, 'success');
      await fetchData();
    } catch (error) {
      //console.error('Copy group failed', error);
      showToast('Copy failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- Handler: Ungroup ---
  const handleUngroupClick = async (group: OriginalFileGroup) => {
    const isConfirmed = await showConfirm(
      'Alert',
      <Typography
        variant="body1"
        sx={{
          color: COLORS.text.primary,
          lineHeight: 1.5,
        }}
      >
        Are you sure you want to turn off this group?
        <br />
        All associated chunks will be deleted, but the original files will be
        kept individually.
      </Typography>,
      'UNGROUP',
    );

    if (isConfirmed) {
      setLoading(true);
      try {
        await DocumentService.unGroupById(group.grpId);
        showToast(
          `Group "${group.grpName}" ungrouped successfully!`,
          'success',
        );
        await fetchData();
      } catch (error) {
        //console.error('Ungroup failed', error);
        showToast('Failed to ungroup', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: File Management (Rename & Copy)
  // ----------------------------------------------------------------------

  // --- Rename File ---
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
        setFileCopyConflict({
          open: false,
          sourceFile: null,
          targetName: '',
          conflictingId: null,
        });
        showToast(`File name "${newName}" already exists!`, 'error');
        setLoading(false);
        return;
      }

      await DocumentService.manageFiles({
        update: [{ fil_id: targetFile.fileId, orig_fil_nm: newName }],
      });
      showToast('File renamed successfully!', 'success');
      await fetchData();
      setFileDialog((prev) => ({ ...prev, open: false }));
    } catch (error) {
      //console.error('Rename file error:', error);
      showToast('Failed to rename file', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- Copy File ---
  const handleCopyFileClick = async (file: OriginalDocumentFile) => {
    const newName = getCopyFileName(file.fileName);
    try {
      const existingId = await DocumentService.checkFileNameExists(newName);
      if (existingId) {
        await handleConflictFlow({
          title: 'File Already Exists',
          itemName: 'file',
          message: (
            <>
              A file named <b>{newName}</b> already exists.
            </>
          ),
          onReplace: async () => {
            try {
              await DocumentService.manageFiles({ delete: [existingId] });
              await executeCopyFile(file, newName);
            } catch (e) {
              showToast('Failed to replace file', 'error');
            }
          },
          onKeep: async () => {
            const nextName = renameDocument(newName);
            await executeCopyFile(file, nextName);
          },
        });
      } else {
        await executeCopyFile(file, newName);
      }
    } catch (error) {
      showToast('Error checking file name', 'error');
    }
  };

  const executeCopyFile = async (
    sourceFile: OriginalDocumentFile,
    targetName: string,
  ) => {
    setLoading(true);
    try {
      await DocumentService.manageFiles({
        create: [
          {
            src_fil_id: sourceFile.fileId,
            orig_fil_nm: targetName,
            fil_grp_id: sourceFile.grpId || null,
            strm_cd: sourceFile.strmCd,
            mod_cd: sourceFile.modCd,
            docu_fil_ctgy_cd: sourceFile.docCtgyCd,
            pgm_nm: sourceFile.pgmNm,
            orig_fil_des: sourceFile.description,
            t_cd: sourceFile.tCd || null,
            orig_fil_cntn_tp: sourceFile.origFilCntnTp,
            fil_prcs_cd:
              statusMap[
                sourceFile.status === undefined ? '' : sourceFile.status
              ],
            docu_fil_tp_cd: sourceFile.docTpCd,
          },
        ],
        update: [],
        delete: [],
      });
      showToast(`File copied to "${targetName}" successfully!`, 'success');
      await fetchData();
      setFileCopyConflict((prev) => ({ ...prev, open: false }));
    } catch (error) {
      //console.error('Copy file error:', error);
      showToast('Failed to copy file', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // HANDLERS: Upload & Queue Processing
  // ----------------------------------------------------------------------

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
          grpId: '',
          owner: 'Me',
          rawFile: file,
          strmCd: filter.stream || undefined,
          modCd: filter.module1 || undefined,
          docCtgyCd: filter.flg_ctgy_cd || undefined,
        }),
      );

      await DocumentService.uploadFiles(mappedFiles);
      showToast(
        `Uploaded ${filesToUpload.length} files successfully!`,
        'success',
      );
      await fetchData();
    } catch (error) {
      //console.error('Upload error:', error);
      showToast('Failed to upload files.', 'error');
    } finally {
      setLoading(false);
      setShowDropOverlay(false);
      dragCounter.current = 0;
    }
  };

  const processUploadQueue = async (
    currentFile: File | undefined,
    remainingFiles: File[],
    validFiles: File[],
  ) => {
    if (!currentFile) {
      if (validFiles.length > 0) {
        await executeUpload(validFiles);
      } else {
        setLoading(false);
      }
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
              //console.error('Delete failed', error);
              processUploadQueue(
                remainingFiles[0],
                remainingFiles.slice(1),
                validFiles,
              );
            }
          },
          onKeep: async () => {
            const renamedFile = renameFile(currentFile);
            processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
              ...validFiles,
              renamedFile,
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
      //console.error('Validation error', error);
      processUploadQueue(remainingFiles[0], remainingFiles.slice(1), [
        ...validFiles,
        currentFile,
      ]);
    }
  };

  const processAndUploadFiles = async (incomingFiles: File[]) => {
    // 1. Check Stream/Module
    if (!filter.stream || !filter.module1) {
      showToast('Please select Stream and Module before uploading.', 'warning');
      return;
    }

    const currentCount = uploadFiles.length;
    const limit = 10 - currentCount;
    const filesToCheck = incomingFiles.slice(0, limit);
    if (filesToCheck.length === 0) return;

    // 2. Check Extension & Name Length
    const validExtFiles: File[] = [];
    filesToCheck.forEach((f) => {
      // Check Name Length (Max 255)
      if (f.name.length > 255) {
        showToast(
          `File name is too long (Max 255 characters): ${f.name}`,
          'error',
        );
        return;
      }
      // Check Extension
      if (isValidExtension(f.name)) {
        validExtFiles.push(f);
      } else {
        showToast(`File type not allowed for UI: ${f.name}`, 'error');
      }
    });

    if (validExtFiles.length === 0) return;

    // 3. Check Program ID (UI Section)
    if (section === 'ui') {
      setLoading(true);

      try {
        const checkResults = await Promise.all(
          validExtFiles.map(async (file) => {
            const isValid = await checkProgramIdValid(file.name);
            return { file, isValid };
          }),
        );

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
            if (validExtFiles.length > 0) {
              processUploadQueue(validExtFiles[0], validExtFiles.slice(1), []);
            }
          } else {
            setLoading(false);
          }
          return;
        }
        processUploadQueue(validExtFiles[0], validExtFiles.slice(1), []);
      } catch (error) {
        //console.error(error);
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
  // HANDLERS: Drag & Drop to Group (Conflict Logic)
  // ----------------------------------------------------------------------

  const executeMoveFiles = async (payload: any[]) => {
    if (payload.length === 0) return;
    setLoading(true);
    try {
      await DocumentService.manageFiles({
        create: [],
        update: payload,
        delete: [],
      });
      showToast(`Moved ${payload.length} files successfully!`, 'success');
      await fetchData();
    } catch (error) {
      //console.error('Move error:', error);
      showToast('Failed to move files.', 'error');
    } finally {
      setLoading(false);
      setDropConflict((prev) => ({
        ...prev,
        open: false,
        processedPayload: [],
      }));
    }
  };

  const processDropQueue = async (
    currentFileId: string | undefined,
    remainingFileIds: string[],
    targetGroupFiles: OriginalDocumentFile[],
    targetGroup: { id: string; name: string },
    currentPayload: any[],
  ) => {
    // Base Case
    if (!currentFileId) {
      await executeMoveFiles(currentPayload);
      return;
    }

    const fileObj = files.find((f) => f.fileId === currentFileId);
    if (!fileObj) {
      processDropQueue(
        remainingFileIds[0],
        remainingFileIds.slice(1),
        targetGroupFiles,
        targetGroup,
        currentPayload,
      );
      return;
    }

    const conflict = targetGroupFiles.find(
      (f) => f.fileName === fileObj.fileName,
    );

    if (conflict) {
      await handleConflictFlow({
        title: 'File Conflict in Group',
        itemName: 'file',
        message: (
          <>
            File <b>{fileObj.fileName}</b> exists in group{' '}
            <b>{targetGroup.name}</b>.
          </>
        ),
        onReplace: async () => {
          try {
            await DocumentService.manageFiles({ delete: [conflict.fileId] });
            const payloadItem = {
              fil_id: fileObj.fileId,
              fil_grp_id: targetGroup.id,
            };
            processDropQueue(
              remainingFileIds[0],
              remainingFileIds.slice(1),
              targetGroupFiles,
              targetGroup,
              [...currentPayload, payloadItem],
            );
          } catch (e) {
            processDropQueue(
              remainingFileIds[0],
              remainingFileIds.slice(1),
              targetGroupFiles,
              targetGroup,
              currentPayload,
            );
          }
        },
        onKeep: async () => {
          const newName = renameDocument(fileObj.fileName);
          const payloadItem = {
            fil_id: fileObj.fileId,
            fil_grp_id: targetGroup.id,
            orig_fil_nm: newName,
          };
          processDropQueue(
            remainingFileIds[0],
            remainingFileIds.slice(1),
            targetGroupFiles,
            targetGroup,
            [...currentPayload, payloadItem],
          );
        },
        onCancel: () => {
          processDropQueue(
            remainingFileIds[0],
            remainingFileIds.slice(1),
            targetGroupFiles,
            targetGroup,
            currentPayload,
          );
        },
      });
    } else {
      const newPayloadItem = {
        fil_id: fileObj.fileId,
        fil_grp_id: targetGroup.id,
      };
      processDropQueue(
        remainingFileIds[0],
        remainingFileIds.slice(1),
        targetGroupFiles,
        targetGroup,
        [...currentPayload, newPayloadItem],
      );
    }
  };

  const handleDropFilesToGroup = async (
    fileIds: string[],
    grpId: string,
    grpName: string,
  ) => {
    const filesToMove = files.filter((f) => fileIds.includes(f.fileId));
    const alreadyGrouped = filesToMove.filter(
      (f) => f.grpId && f.grpId.trim() !== '',
    );
    if (alreadyGrouped.length > 0) {
      showToast(
        `Some files are already in a group. Please ungroup them first.`,
        'error',
      );
      return;
    }
    setLoading(true);
    try {
      const res = await DocumentService.getGroupById(grpId);
      processDropQueue(
        fileIds[0],
        fileIds.slice(1),
        res.files,
        { id: grpId, name: grpName },
        [],
      );
    } catch (e) {
      //console.error(e);
      showToast('Failed to access group data', 'error');
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // FILTERED DATA
  // ----------------------------------------------------------------------

  const now = new Date();
  const visibleChunkGroups = groups.filter((g) => g.status === 'New');
  const visibleChunkFiles = files.filter((f) => f.status === 'New');

  const filteredGroups = groups.filter((g) => {
    if (filterMode === 'favorite') return g.favorite;
    if (filterMode === 'recent') {
      if (!g.creDate || g.status !== 'New') return false;
      const hours =
        (now.getTime() - new Date(g.creDate).getTime()) / (1000 * 60 * 60);
      return hours <= 72;
    }
    if (filterMode === 'myUploads') return g.owner === currentUserId;
    if (activeTab === 'chunking') return g.status === 'New';
    if (clientSearchTerm.trim()) {
      const term = clientSearchTerm.toLowerCase().trim();
      return g.grpName?.toLowerCase().includes(term);
    }
    return true;
  });

  const filteredFiles = files.filter((f) => {
    if (filterMode === 'favorite') return f.favorite;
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

  const totalItems = visibleChunkGroups.length + visibleChunkFiles.length;
  const totalSelected = selectedGroupIds.length + selectedFileIds.length;
  const isAllSelected = totalItems > 0 && totalSelected === totalItems;
  const isIndeterminate = totalSelected > 0 && totalSelected < totalItems;

  // ----------------------------------------------------------------------
  // HANDLERS: PREVIEW FILE
  // ----------------------------------------------------------------------
  const handlePreviewFile = (file: OriginalDocumentFile) => {
    if (!file.thumbNail) {
      showToast('No preview available for this file.', 'warning');
      return;
    }

    setPreviewState({
      open: true,
      file: file,
      url: file.thumbNail,
    });
  };

  const handleClosePreview = () => {
    setPreviewState({ open: false, file: null, url: null });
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
        {/* Header Tabs */}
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

        {/* Main Content */}
        <SectionArea
          sx={{
            height: 'auto',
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
            <Box mb={2}>
              <FileDropZone
                visible={showDropOverlay}
                onFiles={handleDropFiles}
              />
            </Box>

            <Box
              sx={{ display: activeTab === 'fileUploads' ? 'block' : 'none' }}
            >
              <Sidebar title={sidebarTitle} onMenuClick={handleSidebarClick} />
            </Box>

            {/* Same Layout Logic for activeTab... */}
            {activeTab === 'fileUploads' ? (
              <>
                <Box
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      pt: 1,
                      px: 2,
                      flexShrink: 0,
                      bgcolor: COLORS.grey[50],
                      zIndex: 10,
                      position: 'sticky',
                      top: 0,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          color="#1F2937"
                        >
                          {t('File List')}
                        </Typography>
                      </Box>
                      <ActionBar
                        filterMode={filterMode}
                        onClickFavorite={handleClickFavorite}
                        onClickRecent={handleClickRecent}
                        onAddGroup={handleOpenCreateGroup}
                        onAddFile={() =>
                          document.getElementById('file-picker')?.click()
                        }
                        onSearch={handleTextSearch}
                        disabledAdd={!isLeafSelected}
                        onMakeGroup={handleStartMakeGroup}
                        disabledMakeGroup={isGroupingMode}
                        onClickMyUploads={handleClickMyUploads}
                      />
                    </Box>
                  </Box>
                  <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
                    {!filter.stream ? (
                      <Box
                        sx={{
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: COLORS.blueGrey[300],
                          fontSize: '18px',
                          fontWeight: 500,
                          userSelect: 'none',
                          opacity: 0.9,
                        }}
                      >
                        {t('Please choose a Stream or Module')}
                      </Box>
                    ) : (
                      <>
                        {/* Group Section */}
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Box
                            onClick={() => setIsGroupExpanded(!isGroupExpanded)}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              mb: 1,
                              mt: 1,
                              '&:hover': {
                                cursor: 'pointer',
                              },
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: '16px',
                                fontWeight: 600,
                                color: COLORS.text.primary,
                              }}
                            >
                              {t('Group')}
                            </Typography>
                            <ArrowDropUpIcon
                              sx={{
                                fontSize: 22,
                                color: COLORS.text.primary,
                                mt: '2px',
                                transform: isGroupExpanded
                                  ? 'rotate(0deg)'
                                  : 'rotate(180deg)',
                                transition: 'transform 0.2s ease',
                              }}
                            />
                          </Box>
                        </Box>

                        <Collapse
                          in={isGroupExpanded}
                          timeout="auto"
                          unmountOnExit
                        >
                          <GroupCardSection
                            groups={filteredGroups}
                            total={totalGroups}
                            tabActive={activeTab}
                            onGroupClick={handleGroupClick}
                            onViewMore={handleGroupViewMore}
                            onToggleFavorite={handleToggleGroupFavorite}
                            onDeleteGroup={handleDeleteGroup}
                            onDropFileToGroup={handleDropFilesToGroup}
                            onRenameGroup={handleOpenRenameGroup}
                            onCopyGroup={handleOpenCopyDialog}
                            selectedIds={selectedGroupIds}
                            onToggleSelect={handleToggleGroupSelect}
                            onUngroupClick={handleUngroupClick}
                            onDownloadGroup={(group) =>
                              handleDownloadGroup(group.grpId, group.grpName)
                            }
                            isGroupingMode={isGroupingMode}
                          />
                        </Collapse>
                        <Box sx={{ my: 2 }} />

                        {/* File Section */}
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Box
                            onClick={() => setIsFileExpanded(!isFileExpanded)}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              mb: 1,
                              mt: 1,
                              '&:hover': {
                                cursor: 'pointer',
                              },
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
                                transform: isFileExpanded
                                  ? 'rotate(0deg)'
                                  : 'rotate(180deg)',
                                transition: 'transform 0.2s ease',
                              }}
                            />
                          </Box>
                        </Box>
                        <Collapse
                          in={isFileExpanded}
                          timeout="auto"
                          unmountOnExit
                        >
                          <FileCardSection
                            files={filteredFiles}
                            total={totalFiles}
                            onViewMore={handleFileViewMore}
                            mode="main"
                            grouping={isGroupingMode}
                            orderedFiles={groupSelectOrder}
                            onSelectOrder={handleSelectOrder}
                            onToggleFavorite={handleToggleFileFavorite}
                            onDeleteFile={handleDeleteFileClick}
                            onDownloadFile={handleDownloadFile}
                            selectedIds={selectedFileIds}
                            onToggleSelect={handleToggleFileSelect}
                            tabActive={activeTab}
                            onRenameFile={handleRenameFileClick}
                            onCopyFile={handleCopyFileClick}
                            onClick={handlePreviewFile}
                          />
                        </Collapse>
                      </>
                    )}
                  </Box>
                </Box>
              </>
            ) : (
              /* TAB: Chunking */
              <>
                <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
                  {!filter.stream ? (
                    <Box
                      sx={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: COLORS.blueGrey[300],
                        fontSize: '18px',
                        fontWeight: 500,
                        userSelect: 'none',
                        opacity: 0.9,
                      }}
                    >
                      {t('Please choose a Stream or Module')}
                    </Box>
                  ) : (
                    <>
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
                                  '&.Mui-checked': {
                                    color: COLORS.primary.dark,
                                  },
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
                      {/* ================= GROUP SECTION ================= */}
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box
                          onClick={() => setIsGroupExpanded(!isGroupExpanded)}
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
                            {t('Group')}
                          </Typography>
                          <ArrowDropUpIcon
                            sx={{
                              fontSize: 22,
                              color: COLORS.text.primary,
                              mt: '2px',
                              transform: isGroupExpanded
                                ? 'rotate(0deg)'
                                : 'rotate(180deg)',
                              transition: 'transform 0.2s ease',
                            }}
                          />
                        </Box>
                      </Box>

                      <Collapse
                        in={isGroupExpanded}
                        timeout="auto"
                        unmountOnExit
                      >
                        <GroupCardSection
                          groups={filteredGroups}
                          total={totalGroups}
                          tabActive={activeTab}
                          onGroupClick={handleGroupClick}
                          onViewMore={handleGroupViewMore}
                          onToggleFavorite={handleToggleGroupFavorite}
                          onDeleteGroup={handleDeleteGroup}
                          onDropFileToGroup={handleDropFilesToGroup}
                          onRenameGroup={handleOpenRenameGroup}
                          onCopyGroup={handleOpenCopyDialog}
                          selectedIds={selectedGroupIds}
                          onToggleSelect={handleToggleGroupSelect}
                          onUngroupClick={handleUngroupClick}
                          onDownloadGroup={(group) =>
                            handleDownloadGroup(group.grpId, group.grpName)
                          }
                          isGroupingMode={isGroupingMode}
                        />
                      </Collapse>

                      <Box sx={{ my: 2 }} />

                      {/* ================= FILE SECTION ================= */}
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box
                          onClick={() => setIsFileExpanded(!isFileExpanded)}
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
                            {t('File')}
                          </Typography>
                          <ArrowDropUpIcon
                            sx={{
                              fontSize: 22,
                              color: COLORS.text.primary,
                              mt: '1px',
                              transform: isFileExpanded
                                ? 'rotate(0deg)'
                                : 'rotate(180deg)',
                              transition: 'transform 0.2s ease',
                            }}
                          />
                        </Box>
                      </Box>

                      <Collapse
                        in={isFileExpanded}
                        timeout="auto"
                        unmountOnExit
                      >
                        <FileCardSection
                          files={filteredFiles}
                          total={totalFiles}
                          onViewMore={handleFileViewMore}
                          mode="main"
                          grouping={isGroupingMode}
                          orderedFiles={groupSelectOrder}
                          onSelectOrder={handleSelectOrder}
                          onToggleFavorite={handleToggleFileFavorite}
                          onDeleteFile={handleDeleteFileClick}
                          onDownloadFile={handleDownloadFile}
                          selectedIds={selectedFileIds}
                          onToggleSelect={handleToggleFileSelect}
                          tabActive={activeTab}
                          onRenameFile={handleRenameFileClick}
                          onCopyFile={handleCopyFileClick}
                        />
                      </Collapse>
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

                      <Collapse
                        in={isPersonalPrompt}
                        timeout="auto"
                        unmountOnExit
                      >
                        <TextField
                          value={promptText}
                          onChange={(e) => setPromptText(e.target.value)}
                          multiline
                          minRows={20}
                          fullWidth
                        />
                      </Collapse>
                    </>
                  )}
                </Box>
              </>
            )}
          </Box>
        </SectionArea>
      </Box>

      {/* Footer Actions */}
      <FooterArea>
        <Button
          variant="contained"
          sx={{
            borderRadius: '10px',
            px: 4,
            bgcolor: COLORS.primary.main,
            color: COLORS.warning.contrastText,
            fontWeight: 500,
            boxShadow: 'none',
            textTransform: 'capitalize',
            '&:hover': {
              bgcolor: COLORS.warning.states.hover,
            },
          }}
          onClick={() => {
            //console.log('Save order:', groupSelectOrder);
            handleFooterButtonClick();
          }}
        >
          {t(nameButtonFooter)}
        </Button>
      </FooterArea>
      <AddGroupDialog
        open={groupDialog.open}
        mode={groupDialog.mode}
        initialName={groupDialog.targetGroup?.grpName || ''}
        onClose={() => setGroupDialog((prev) => ({ ...prev, open: false }))}
        onSave={handleGroupAction}
      />
      <AddGroupDialog
        open={fileDialog.open}
        mode="rename"
        initialName={fileDialog.targetFile?.fileName || ''}
        onClose={() => setFileDialog({ ...fileDialog, open: false })}
        onSave={handleSaveRenameFile}
        customTitle="Rename File"
        customButtonLabel="Save"
      />

      <input
        id="file-picker"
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
          if (previewState.file) {
            handleDownloadFile(
              previewState.file.fileId,
              previewState.file.fileName,
            );
          }
        }}
      />
    </>
  );
}
