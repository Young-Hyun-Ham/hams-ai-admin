import {
  ArrowDropDown,
  ExpandMore,
  LocalOffer,
  OpenInNew,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Collapse,
  Divider,
  IconButton,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import APIIcon from '@/assets/icon-agent-api.svg';
import {
  PimAnswerSource,
  ChatAnswerSource,
  RetrievalAnswerSource,
  ApiAnswerSource,
} from '@/lib/types/chat_v2';
import { COLORS } from '@/lib/theme';
import { ImagePreviewModal } from '@/components/common/ImagePreviewModal';
import { chatService } from '@/lib/api/services/chatRetrievalService';
import { useChatUIStore } from '../store';
import useAlert from '@/lib/hooks/useAlert';
import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';

function getRankSuffix(rank: number) {
  return rank === 1 ? 'st' : rank === 2 ? 'nd' : rank === 3 ? 'rd' : 'th';
}

const RankBadge = ({ rank }: { rank: number }) => {
  return (
    <Box
      width={36}
      height={36}
      display={'flex'}
      alignItems={'center'}
      justifyContent={'center'}
      borderRadius={99}
      bgcolor={COLORS.primary.states.focus}
      border={1}
      borderColor={COLORS.blueGrey[100]}
      color={COLORS.primary.main}
      gap={'2px'}
    >
      <Typography fontSize={16} fontWeight={500}>
        {rank}
      </Typography>
      <Typography fontSize={12} fontWeight={500} mt={'1px'}>
        {getRankSuffix(rank)}
      </Typography>
    </Box>
  );
};

const KeywordChip = ({ keyword }: { keyword: string }) => {
  return (
    <Typography
      fontSize={12}
      px={1}
      py={0.5}
      width={'fit-content'}
      borderRadius={2}
      bgcolor={COLORS.blueGrey[50]}
      lineHeight={1}
      letterSpacing={0.14}
    >
      {keyword}
    </Typography>
  );
};

export const RetrievalSource = ({
  source,
}: {
  source: RetrievalAnswerSource;
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isKeywordsExpanded, setIsKeywordsExpanded] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const previewUrl = source.previewFiles?.[0] ?? null;
  const router = useRouter();
  const { showAlert } = useAlert();

  // Build the edit URL: prefer source.editUrl, fallback to a sensible path using chunkName or sourceRank

  const handleOpenEdit = async () => {
    try {
      const res = await chatService.getChunkURL(source.unitId);
      if (res) {
        // window.open(res.url, '_blank', 'noopener,noreferrer');
        router.push(`/knowledge/chunks/${res}`);
        // window.open(`/knowledge/chunks/${res}`, "_blank", "noopener,noreferrer");
      } else {
        showAlert('error', 'Error', 'No edit URL returned from server.');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Error', 'Error fetching edit URL');
    }
  };

  return (
    <Box
      border={1}
      borderColor={COLORS.blueGrey[200]}
      borderRadius={1}
      display={'flex'}
      flexDirection={'column'}
    >
      <Box
        display={'flex'}
        flexDirection={'row'}
        alignItems={'center'}
        gap={1.5}
        px={2}
        pt={1.5}
        pb={1.5}
      >
        <RankBadge rank={source.sourceRank} />
        <Box flexGrow={1}>
          <Typography
            id={`retrieval-source-title-${source.sourceRank}`}
            fontSize={16}
            fontWeight={500}
          >
            {source.unitTitle}
          </Typography>
          <Typography fontSize={14} color={COLORS.blueGrey[400]}>
            {source.chnkTitle}
          </Typography>
        </Box>
        <IconButton
          size="small"
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ExpandMore
            sx={{
              fontSize: 20,
              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </IconButton>
      </Box>

      <Collapse in={isExpanded}>
        {/* preview + content omitted for brevity (kept as in your original) */}
        <Box p={2} pt={0} display={'flex'} flexDirection={'column'} gap={1.5}>
          <Typography
            fontSize={14}
            lineHeight={'20px'}
            letterSpacing={0.14}
            color={COLORS.blueGrey[700]}
          >
            {source.content}
          </Typography>

          {/* EDIT CHUNK button: opens a new tab */}
          <Button
            size="small"
            variant="contained"
            onClick={handleOpenEdit}
            endIcon={<OpenInNew sx={{ fontSize: 20 }} />}
          >
            {t('EDIT CHUNK')}
          </Button>
        </Box>

        {/* <Divider /> */}
        {/* rest stays the same */}
        {/* <Box p={2} pt={1} pb={1} display={'flex'} flexDirection={'column'}> */}
        {/* <Box
            display={'flex'}
            alignItems={'center'}
            gap={0.5}
            bgcolor={COLORS.grey[100]}
            px={2}
            py={1}
            mb={1}
            borderRadius={'6px'}
          >
            <Typography
              fontSize={12}
              color={COLORS.blueGrey[300]}
              display={'flex'}
              alignItems={'center'}
              gap={0.5}
              mr={1}
            >
              <LocalOffer sx={{ fontSize: 16 }} />
              Keywords
            </Typography>
            {source.keywords?.map((keyword, index) => (
              <KeywordChip key={`${keyword}-${index}`} keyword={keyword} />
            ))}
          </Box> */}
        {/* <Box display={'flex'} flexDirection={'row'} alignItems={'center'}>
            <Typography
              fontSize={12}
              lineHeight={1}
              letterSpacing={0.14}
              color={COLORS.blueGrey[300]}
              display={'flex'}
              alignItems={'center'}
              gap={1}
              flex={1}
            >
              <LocalOffer sx={{ fontSize: 16 }} />
              Matched Keywords
            </Typography>
            <IconButton
              size="small"
              onClick={() => setIsKeywordsExpanded(!isKeywordsExpanded)}
            >
              <ArrowDropDown
                sx={{
                  fontSize: 20,
                  transform: isKeywordsExpanded
                    ? 'rotate(180deg)'
                    : 'rotate(0deg)',
                }}
              />
            </IconButton>
          </Box> */}
        {/* <Collapse in={isKeywordsExpanded}>
            <Box
              display={'flex'}
              flexDirection={'row'}
              gap={1}
              flexWrap={'wrap'}
            >
              {source.matchedKeywords.map((keyword, index) => (
                <KeywordChip key={`${keyword}-${index}`} keyword={keyword} />
              ))}
            </Box>
            <Button
              size="small"
              variant="outlined"
              fullWidth
              sx={{ mt: 1.5, mb: 1 }}
            >
              EDIT KEYWORDS
            </Button>
          </Collapse> */}
        {/* </Box> */}
      </Collapse>
    </Box>
  );
};

export const ApiSource = ({
  source,
  question,
}: {
  source: ApiAnswerSource;
  question: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isSpecificFieldsExpanded, setIsSpecificFieldsExpanded] =
    useState(true);
  const openJsonViewer = useChatUIStore((s) => s.openJsonViewer);
  const setApiMainParams = useApiMainStore((s) => s.setApiMainParams);
  const router = useRouter();
  const { showAlert } = useAlert();

  const handleOpenEditAPI = async () => {
    try {
      // const apiId = source.specificFields.apiDefnId;
      const apiId = 'API20251028044504001';
      if (apiId) {
        console.log(question);
        setApiMainParams({
          routerId: '',
          apiId,
          userQuestion: question,
          paramSetId: '',
        });
        router.push(`/management/api-main`);
      } else {
        showAlert('error', 'Error', 'There are no API Defination');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Error', 'Error fetching edit URL');
    }
  };

  const handleOpenEditIntent = async () => {
    try {
      const res = source.specificFields.inttId;
      if (res) {
        router.push(`/management/intent?id=${res}`);
      } else {
        showAlert('error', 'Error', 'There are no Intent');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Error', 'Error fetching edit URL');
    }
  };

  return (
    <Box
      border={1}
      borderColor={COLORS.blueGrey[200]}
      borderRadius={1}
      display={'flex'}
      flexDirection={'column'}
    >
      <Box
        display={'flex'}
        flexDirection={'row'}
        alignItems={'center'}
        gap={1.5}
        px={2}
        pt={1.5}
        pb={1.5}
      >
        <RankBadge rank={source.sourceRank} />
        <Typography fontSize={16} fontWeight={500} flex={1}>
          {source.unitTitle}
        </Typography>
        <IconButton
          size="small"
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ExpandMore
            sx={{
              fontSize: 20,
              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </IconButton>
      </Box>
      <Collapse in={isExpanded}>
        <Box p={2} pt={0} display={'flex'} flexDirection={'column'} gap={1.5}>
          <Typography
            fontSize={14}
            lineHeight={'20px'}
            letterSpacing={0.14}
            color={COLORS.blueGrey[700]}
          >
            {source.content}
          </Typography>
          <Box
            border={1}
            borderColor={COLORS.blueGrey[50]}
            borderRadius={1}
            px={1.5}
            py={1}
            display={'flex'}
            flexDirection={'column'}
          >
            <Box
              display={'flex'}
              flexDirection={'row'}
              alignItems={'center'}
              gap={1}
            >
              <Box
                bgcolor={COLORS.agent.api.background}
                borderRadius={99}
                p={0.5}
                width={24}
                height={24}
                display={'flex'}
                alignItems={'center'}
                justifyContent={'center'}
                gap={1}
              >
                <APIIcon />
              </Box>
              <Typography
                fontSize={14}
                color={COLORS.text.primary}
                fontWeight={600}
                flex={1}
              >
                API Call
              </Typography>
              <IconButton
                size="small"
                onClick={() =>
                  setIsSpecificFieldsExpanded(!isSpecificFieldsExpanded)
                }
              >
                <ArrowDropDown
                  sx={{
                    fontSize: 20,
                    transform: isSpecificFieldsExpanded
                      ? 'rotate(180deg)'
                      : 'rotate(0deg)',
                  }}
                />
              </IconButton>
            </Box>
            <Collapse in={isSpecificFieldsExpanded}>
              <Typography fontSize={14} color={COLORS.blueGrey[700]}>
                {`Endpoint: ${source.specificFields.endpoint}`}
              </Typography>
              <Typography fontSize={14} color={COLORS.blueGrey[700]}>
                {`Intent ID: ${source.specificFields.inttId}`}
              </Typography>
              <Typography fontSize={14} color={COLORS.blueGrey[700]}>
                {`Main Question: ${source.specificFields.mainQuestion}`}
              </Typography>
              {/* <Box
                display={'flex'}
                bgcolor={COLORS.grey[100]}
                px={2}
                py={1.5}
                gap={1}
                mt={1}
                borderRadius={'6px'}
                flexDirection={'column'}
              >
                <Typography fontSize={16} fontWeight={500}>
                  Intent
                </Typography>
                <Box
                  display={'flex'}
                  flexDirection={'row'}
                  gap={1}
                  flexWrap={'wrap'}
                >
                  <Typography
                    fontSize={12}
                    color={COLORS.blueGrey[300]}
                    display={'flex'}
                    alignItems={'center'}
                    gap={0.5}
                  >
                    <LocalOffer sx={{ fontSize: 16 }} />
                    Keywords
                  </Typography>
                  {source.intent.keywords.map((keyword, index) => (
                    <KeywordChip
                      key={`${keyword}-${index}`}
                      keyword={keyword}
                    />
                  ))}
                </Box>
                <Typography fontSize={14} color={COLORS.blueGrey[700]}>
                  {source.intent.description}
                </Typography>
              </Box> */}
            </Collapse>
          </Box>
          <Box display={'flex'} flexDirection={'row'} gap={1}>
            <Button
              variant="outlined"
              size="small"
              fullWidth
              onClick={() => openJsonViewer(source.specificFields.json)}
            >
              VIEW JSON DATA
            </Button>
            <Button
              variant="contained"
              size="small"
              fullWidth
              onClick={handleOpenEditAPI}
            >
              EDIT API
              <OpenInNew sx={{ fontSize: 20, ml: 1 }} />
            </Button>
            <Button
              variant="contained"
              size="small"
              fullWidth
              onClick={handleOpenEditIntent}
            >
              EDIT INTENT
              <OpenInNew sx={{ fontSize: 20, ml: 1 }} />
            </Button>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
};

// export const PimSource = ({ source }: { source: PimAnswerSource }) => {
//   const [isExpanded, setIsExpanded] = useState(true);

//   return (
//     <Box
//       border={1}
//       borderColor={COLORS.blueGrey[200]}
//       borderRadius={1}
//       display={'flex'}
//       flexDirection={'column'}
//     >
//       <Box
//         display={'flex'}
//         flexDirection={'row'}
//         alignItems={'center'}
//         gap={1.5}
//         px={2}
//         pt={1.5}
//         pb={1.5}
//       >
//         <RankBadge rank={source.sourceRank} />
//         <Typography fontSize={16} fontWeight={500} flex={1}>
//           {source.sourceName}
//         </Typography>
//         <IconButton
//           size="small"
//           sx={{ alignSelf: 'flex-start' }}
//           onClick={() => setIsExpanded(!isExpanded)}
//         >
//           <ExpandMore
//             sx={{
//               fontSize: 20,
//               transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
//             }}
//           />
//         </IconButton>
//       </Box>
//       <Collapse in={isExpanded}>
//         <Box p={2} pt={0} display={'flex'} flexDirection={'column'} gap={1.5}>
//           <Typography fontSize={14} color={COLORS.blueGrey[700]}>
//             {source.sourceDescription}
//           </Typography>
//         </Box>
//       </Collapse>
//     </Box>
//   );
// };

// export const ChatSource = ({ source }: { source: ChatAnswerSource }) => {
//   const [isExpanded, setIsExpanded] = useState(true);

//   return (
//     <Box
//       border={1}
//       borderColor={COLORS.blueGrey[200]}
//       borderRadius={1}
//       display={'flex'}
//       flexDirection={'column'}
//     >
//       <Box
//         display={'flex'}
//         flexDirection={'row'}
//         alignItems={'center'}
//         gap={1.5}
//         px={2}
//         pt={1.5}
//         pb={1.5}
//       >
//         <RankBadge rank={source.sourceRank} />
//         <Typography fontSize={16} fontWeight={500} flex={1}>
//           {source.sourceName}
//         </Typography>
//         <IconButton
//           size="small"
//           sx={{ alignSelf: 'flex-start' }}
//           onClick={() => setIsExpanded(!isExpanded)}
//         >
//           <ExpandMore
//             sx={{
//               fontSize: 20,
//               transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
//             }}
//           />
//         </IconButton>
//       </Box>
//       <Collapse in={isExpanded}>
//         <Box
//           display={'flex'}
//           flexDirection={'row'}
//           gap={1.5}
//           px={2}
//           alignItems={'center'}
//         >
//           <Typography
//             fontSize={12}
//             color={COLORS.blueGrey[300]}
//             display={'flex'}
//             alignItems={'center'}
//             gap={0.5}
//           >
//             <LocalOffer sx={{ fontSize: 16 }} />
//             Chat Context
//           </Typography>
//           {source.context.map((context, index) => (
//             <KeywordChip key={`${context}-${index}`} keyword={context} />
//           ))}
//         </Box>
//         <Box p={2} pt={1.5} display={'flex'} flexDirection={'column'} gap={1.5}>
//           <Typography
//             fontSize={14}
//             lineHeight={'20px'}
//             letterSpacing={0.14}
//             color={COLORS.blueGrey[700]}
//           >
//             {source.sourceDescription}
//           </Typography>
//           <Button variant="contained" size="small" fullWidth>
//             EDIT PROCESS
//           </Button>
//         </Box>
//       </Collapse>
//     </Box>
//   );
// };
