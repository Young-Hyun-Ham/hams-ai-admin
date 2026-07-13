'use client';

import React, { useMemo } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { Chip } from '@/components/common/Chip';
import { useTranslation } from 'react-i18next';
import { useChatboxStore, CitationIdType } from '../store/useChatboxStore';
import { COLORS } from '@/lib/theme';

interface DocumentInfo {
  id: CitationIdType;
  tag: string;
  tagColor: string;
  tagBg: string;
  docId: string;
  title: string;
  fullTitle: string;
  paragraphs: string[];
  highlightIndex: number;
}

export default function SourceTab() {
  const { t } = useTranslation();
  const selectedCitationId = useChatboxStore((s) => s.selectedCitationId);
  const setSelectedCitationId = useChatboxStore((s) => s.setSelectedCitationId);

  const documentData: Record<CitationIdType, DocumentInfo> = useMemo(
    () => ({
      'ref-1': {
        id: 'ref-1',
        tag: 'LOGISTICS',
        tagColor: COLORS.primary.main,
        tagBg: COLORS.primary.states.selected,
        docId: 'DOC-PNC-2024-001',
        title: t('Busan New Port (PNC) Handling Charge Regulation'),
        fullTitle: t('Busan New Port Terminal Operation Manual V4.2'),
        highlightIndex: 2,
        paragraphs: [
          t(
            'Chapter 1 General Rules: This regulation defines the billing and payment procedures for all vessel cargo handling and container yard operation costs incurred at the PNC Terminal in Busan New Port.',
          ),
          t(
            'Chapter 2 Cargo Handling Cost Calculation: The terminal operator calculates the THC (Terminal Handling Charge) in real-time based on the completed work list. The calculated amount is automatically sent as an invoice via EDI to either the shipping line or the shipper based on their contract terms.',
          ),
          t(
            'Chapter 3 Billing & Transmission: [Citation 1] When an invoice is received from the terminal operator, the shipping lines internal system verifies the integrity of the data via the Logistics Facility Expense (FCX) module. The verified data is automatically transferred to the Finance module to generate Accounts Payable (AP) data, which remains in a Pending status awaiting final payment approval from the manager.',
          ),
          t(
            'Chapter 4 Waiving Clause: For empty container inbound and specific cargo dispatched within 24 hours, a part or all of the terminal handling charge may be waived, following the pre-agreed tariff table.',
          ),
          t(
            'Addendum: This regulation is applied retroactively from January 1, 2024, and all demurrage incurred due to violations is charged depending on the responsible party.',
          ),
          t('... (The rest is omitted) ...'),
        ],
      },
      'ref-2': {
        id: 'ref-2',
        tag: 'FINANCE',
        tagColor: COLORS.indigo[600],
        tagBg: COLORS.grey[100],
        docId: 'DOC-FAP-RULE-02',
        title: t('Settlement Module AP Transmission Logic Guidelines'),
        fullTitle: t('Finance Settlement AP Approval Process Guide'),
        highlightIndex: 2,
        paragraphs: [
          t(
            'Chapter 1 Overview: This guideline aims to establish a standard for reflecting accounts payable (AP) information interfaced from the settlement module (FCX) into accounting registers and payment processing.',
          ),
          t(
            'Chapter 2 Settlement Verification: Transmitted expense data must pass the automated audit system (Audit Logic) that compares the data with contract rate information.',
          ),
          t(
            '[Citation 2] Settlement data received in the FAP module undergoes a primary review by the person in charge, followed by final approval from the department head. For PNC terminal costs with auto-approval rules, transactions under $5,000 are automatically approved by the system and the payment date is confirmed.',
          ),
          t(
            'Chapter 3 Exception Handling: Transmitted data that fails approval must specify the reason and be rejected back to the verification auditor.',
          ),
          t(
            'Addendum: This guideline is applied immediately starting from its distribution date on 2023-11-15.',
          ),
          t('... (The rest is omitted) ...'),
        ],
      },
      'ref-3': {
        id: 'ref-3',
        tag: 'OPERATION',
        tagColor: COLORS.warning.main,
        tagBg: COLORS.warning.states.selected,
        docId: 'DOC-OPS-RO-2023',
        title: t('D/O Release and Container Cargo Outbound Regulation'),
        fullTitle: t('Shipping Line Cargo Outbound and D/O Regulation'),
        highlightIndex: 2,
        paragraphs: [
          t(
            'Chapter 1 Purpose: This regulation aims to promote the prompt and smooth release of import cargo and clarify the transaction procedure between bills of lading and delivery orders (D/O).',
          ),
          t(
            'Chapter 2 Issuance Procedure: The consignee must submit proof of freight settlement and documents to the shipping line to request D/O issuance.',
          ),
          t(
            '[Citation 3] The Delivery Order (D/O) required for the shipper to pick up cargo from the PNC terminal automatically generates a Release code and interfaces with the terminal once the shipping lines payment obligation (AP) is confirmed or the shippers payment is verified.',
          ),
          t(
            'Chapter 3 Release Management: The PNC terminal gate permits cargo pickup only for containers matching the automatic Release code received via EDI.',
          ),
          t(
            'Addendum: This regulation is amended and implemented on June 1, 2023.',
          ),
          t('... (The rest is omitted) ...'),
        ],
      },
    }),
    [t],
  );

  const activeDoc = useMemo(() => {
    return documentData[selectedCitationId] || documentData['ref-1'];
  }, [selectedCitationId, documentData]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      height="100%"
      sx={{ overflow: 'hidden' }}
    >
      {/* Top Document Selection List */}
      <Box flexShrink={0}>
        <Typography
          fontSize={10}
          fontWeight="bold"
          color="text.secondary"
          sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', mb: 1 }}
        >
          {t('Retrieved Document List')}
        </Typography>
        <Box
          display="flex"
          gap={1.5}
          sx={{
            overflowX: 'auto',
            pb: 1,
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: COLORS.grey[300],
              borderRadius: 3,
            },
          }}
        >
          {(Object.keys(documentData) as CitationIdType[]).map((key) => {
            const doc = documentData[key];
            const isSelected = selectedCitationId === key;
            return (
              <Box
                key={key}
                onClick={() => setSelectedCitationId(key)}
                sx={{
                  minWidth: 180,
                  maxWidth: 220,
                  bgcolor: COLORS.common.white,
                  p: 1.5,
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: isSelected
                    ? COLORS.primary.main
                    : COLORS.grey[200],
                  boxShadow: isSelected
                    ? '0 4px 6px -1px rgba(94, 90, 219, 0.1), 0 2px 4px -1px rgba(94, 90, 219, 0.06)'
                    : '0 1px 3px rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: COLORS.primary.main,
                  },
                }}
              >
                <Chip
                  label={doc.tag}
                  backgroundColor={doc.tagBg}
                  sx={{
                    fontSize: 9,
                    fontWeight: 'bold',
                    height: 18,
                    color: doc.tagColor,
                    borderRadius: '4px',
                  }}
                />
                <Typography
                  fontSize={12}
                  fontWeight="bold"
                  color="text.primary"
                  mt={1}
                  noWrap
                >
                  {doc.title}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Detailed Document Text View */}
      <Paper
        elevation={0}
        sx={{
          flex: 1,
          minHeight: 0,
          border: `1px solid ${COLORS.grey[200]}`,
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: COLORS.common.white,
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          px={2}
          py={1.5}
          borderBottom={`1px solid ${COLORS.grey[100]}`}
          bgcolor={COLORS.grey[50]}
          flexShrink={0}
        >
          <Chip
            label={`${t('Citation')} [${activeDoc.id.replace('ref-', '')}]`}
            backgroundColor={COLORS.primary.main}
            sx={{
              color: COLORS.common.white,
              fontSize: 10,
              fontWeight: 'bold',
              height: 20,
              borderRadius: '4px',
            }}
          />
          <Typography
            fontSize={11}
            fontFamily="monospace"
            color="text.secondary"
          >
            {activeDoc.docId}
          </Typography>
        </Box>

        <Box flex={1} overflow="auto" p={3}>
          <Typography
            variant="h6"
            fontSize={16}
            fontWeight="bold"
            color="text.primary"
            mb={2}
          >
            {activeDoc.fullTitle}
          </Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            {activeDoc.paragraphs.map((pText, index) => {
              const isHighlighted = index === activeDoc.highlightIndex;
              return (
                <Typography
                  key={index}
                  fontSize={13}
                  lineHeight={1.6}
                  color="text.secondary"
                  sx={
                    isHighlighted
                      ? {
                          backgroundColor: '#fef3c7', // amber-100 highlight
                          borderBottom: `2px solid ${COLORS.warning.main}`,
                          fontWeight: 500,
                          color: COLORS.blueGrey[900],
                          p: 1.5,
                          borderRadius: '6px',
                        }
                      : undefined
                  }
                >
                  {pText}
                </Typography>
              );
            })}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
