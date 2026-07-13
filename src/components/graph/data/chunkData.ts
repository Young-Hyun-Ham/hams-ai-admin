/**
 * Chunk and document mock data for the right sidebar "Source Documents" tab.
 * TODO: Replace with real API calls when backend is ready.
 */

export const STREAM_CLASS: Record<string, string> = {
  'CUSTOMER SERVICE': 'cs',
  COMMERCIAL: 'com',
  LOGISTICS: 'log',
  VESSEL: 'ves',
  FINANCE: 'fin',
  OPERATION: 'ops',
  EQUIPMENT: 'fin',
};

export type ChunkDoc = {
  docId: string;
  docTitle: string;
  stream: string;
  chunkIds: string[];
};

export type Chunk = {
  id: string;
  docId: string;
  page: string;
  loc: string;
  text: string;
  bboxes?: {
    page: number;
    left: number;
    top: number;
    width: number;
    height: number;
  }[];
};

export type NodeChunks = {
  docs: ChunkDoc[];
  chunks: Chunk[];
};

// export const CHUNKS: Record<string, NodeChunks> = {
//   'n-bkd': {
//     docs: [
//       {
//         docId: 'DOC-BKD-2024-001',
//         docTitle: "User's Guide_Booking v1.0",
//         stream: 'CUSTOMER SERVICE',
//         chunkIds: ['CHK-BKD-001', 'CHK-BKD-002', 'CHK-BKD-003', 'CHK-BKD-004', 'CHK-BKD-005', 'CHK-BKD-006'],
//       },
//       {
//         docId: 'DOC-SNM-2024-001',
//         docTitle: 'Service Network Mgmt Guide',
//         stream: 'LOGISTICS',
//         chunkIds: ['CHK-BKD-004'],
//       },
//     ],
//     chunks: [
//       {
//         id: 'CHK-BKD-001',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.3',
//         loc: '§1.1 Module Feature',
//         text: 'Booking Stage: 화주 예약 접수(Email/EDI/Web), 선복 확인, Booking 확정 및 Cut-off 공유. Customer Service Stream của bắt đầu.',
//         bboxes: [{ page: 3, left: 50, top: 100, width: 450, height: 60 }]
//       },
//       {
//         id: 'CHK-BKD-002',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.5',
//         loc: '§1 Module Overview',
//         text: 'Booking Creation: 검증된 Booking 정보 기반으로 시스템에 공식 Booking 생성, 고유 Booking No. 부여, VVD/Equipment/Rate 적용.',
//         bboxes: [{ page: 5, left: 50, top: 120, width: 450, height: 60 }]
//       },
//       {
//         id: 'CHK-BKD-003',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.5',
//         loc: '§1 Module Overview',
//         text: 'Downstream Processes: Terminal EDI 전송, 세관 신고 준비, B/L Draft 생성, 공컨 Release Order 발행, Pre-departure Control 연계.',
//         bboxes: [{ page: 5, left: 50, top: 200, width: 450, height: 60 }]
//       },
//       {
//         id: 'CHK-BKD-004',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.6',
//         loc: '§1.2 Module Relationship',
//         text: 'BKD는 SNM(라우트), SKD(스케줄), FRC(운임) 모듈에 의존하며, 결과는 FAR(청구), CBP(수익), DND(체화료), MOV(이동) 모듈로 전달됨.',
//         bboxes: [{ page: 6, left: 50, top: 150, width: 450, height: 60 }]
//       },
//       {
//         id: 'CHK-BKD-005',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.20',
//         loc: '§3.1.1 Booking Creation',
//         text: 'Booking Master 필수 입력: Shipping Party, Contract No., VVD/ETD, Booking Route(POR/POL/POD/DEL), Commodity, Weight, Container Type/Size.',
//         bboxes: [{ page: 20, left: 50, top: 180, width: 450, height: 80 }]
//       },
//       {
//         id: 'CHK-BKD-006',
//         docId: 'DOC-BKD-2024-001',
//         page: 'p.23',
//         loc: '§3.1.1.5 Entering Master',
//         text: 'Route Info(POR/DEL/Terms)와 Sail Due Date 입력 시, POL/POD는 SNM의 최적 Ocean Route를 기반으로 자동 결정됨(Booking Save 이벤트 발생 시).',
//         bboxes: [{ page: 23, left: 50, top: 130, width: 450, height: 80 }]
//       },
//     ],
//   },
//   'n-frc-p1': {
//     docs: [
//       { docId: 'DOC-FRC-2024-001', docTitle: "User's Guide_FRC v1.0", stream: 'COMMERCIAL', chunkIds: ['CHK-FRC-001', 'CHK-FRC-002', 'CHK-FRC-003'] },
//       { docId: 'DOC-FRC-2024-002', docTitle: 'FRC Rate Table Standard', stream: 'COMMERCIAL', chunkIds: ['CHK-FRC-003'] },
//     ],
//     chunks: [
//       {
//         id: 'CHK-FRC-001',
//         docId: 'DOC-FRC-2024-001',
//         page: 'p.6',
//         loc: '§3.1 Rate Contract',
//         text: 'SC/RFA 계약 생성: 유효기간, Commodity, 항로(POL/POD), MQC, 운임 조건 입력 필수. 계약 상태: Draft → Active → Expired.',
//         bboxes: [{ page: 6, left: 50, top: 100, width: 450, height: 60 }]
//       },
//       {
//         id: 'CHK-FRC-002',
//         docId: 'DOC-FRC-2024-001',
//         page: 'p.6',
//         loc: '§3.1.1 MQC Penalty',
//         text: 'MQC 80% 미달 시 페널티: 미달 TEU × USD 150 자동 산출. 불가항력 인정 시 면제 신청 가능.',
//         bboxes: [{ page: 6, left: 50, top: 180, width: 450, height: 40 }]
//       },
//       {
//         id: 'CHK-FRC-003',
//         docId: 'DOC-FRC-2024-001',
//         page: 'p.7',
//         loc: '§3.2 Special Rate',
//         text: '고객 특별 요율: Base Freight 대비 Discount Rate 및 Tier Rate 매핑 테이블 참조. 우선순위: SC Rate > Tariff Rate.',
//         bboxes: [{ page: 7, left: 50, top: 120, width: 450, height: 60 }]
//       },
//     ],
//   },
//   'n-frc-p2': {
//     docs: [
//       { docId: 'DOC-FRC-2024-001', docTitle: "User's Guide_FRC v1.0", stream: 'COMMERCIAL', chunkIds: ['CHK-FRC-010', 'CHK-FRC-011'] },
//     ],
//     chunks: [
//       { id: 'CHK-FRC-010', docId: 'DOC-FRC-2024-001', page: 'p.10', loc: '§4 Surcharge Rule', text: 'BAF(유류할증료): BDI 연동 월별 자동 산출. 화물/라우트 속성별 면제 조건 자동 판별. 면제 대상: NVOCC, 특정 SC 고객.' },
//       { id: 'CHK-FRC-011', docId: 'DOC-FRC-2024-001', page: 'p.10', loc: '§4 Surcharge Rule', text: 'CAF(통화할증료): USD 기준 환율 차이 발생 시 자동 부과. 지역별 면제 리스트 등록 가능. 매월 1일 기준 환율 적용.' },
//     ],
//   },
//   'n-dnd-p1': {
//     docs: [
//       { docId: 'DOC-DND-2024-001', docTitle: "User's Guide_DND v1.0", stream: 'LOGISTICS', chunkIds: ['CHK-DND-001', 'CHK-DND-002'] },
//       { docId: 'DOC-OPS-2024-003', docTitle: 'D/O 발행 및 컨테이너 반출 규정', stream: 'OPERATION', chunkIds: ['CHK-DND-002'] },
//     ],
//     chunks: [
//       { id: 'CHK-DND-001', docId: 'DOC-DND-2024-001', page: 'p.8', loc: '§2.1 Free Time Rule', text: 'Free Time 기준: 수출 7일, 수입 5일. 항로별 추가 협약 가능. 기산일: Gate-in 또는 Discharge Completion 기준.' },
//       { id: 'CHK-DND-002', docId: 'DOC-DND-2024-001', page: 'p.8', loc: '§2.1 Penalty Rate', text: '초과 요율: 1~5일 USD 30/day, 6~10일 USD 50/day, 11일↑ USD 80/day.' },
//     ],
//   },
//   'n-skd-p1': {
//     docs: [
//       { docId: 'DOC-SKD-2024-001', docTitle: "User's Guide_SKD v1.0", stream: 'VESSEL', chunkIds: ['CHK-SKD-001', 'CHK-SKD-002'] },
//     ],
//     chunks: [
//       { id: 'CHK-SKD-001', docId: 'DOC-SKD-2024-001', page: 'p.3', loc: '§2.1 Schedule Creation', text: 'Proforma Schedule: 선사 노선 계획 기반 기준 스케줄. VVD 부여, 항만 입출항 시간 관리. Booking Open/Close 통제.' },
//       { id: 'CHK-SKD-002', docId: 'DOC-SKD-2024-001', page: 'p.3', loc: '§2.1 Change Rule', text: 'Skip/Add Call: 항만 혼잡·기상 이슈 발생 시 영업팀 사전 협의 후 처리. Skip 시 해당 VVD Booking 자동 경보 발송.' },
//     ],
//   },
// };

// export const DOC_PAGES: Record<string, any> = {
//   'n-bkd': {
//     docTitle: "User's Guide_Booking v1.0",
//     totalPages: 30,
//     defaultPage: 3,
//     pages: {
//       3: `<h2>1.1 Module Feature</h2><div class='chunk-hl active-chunk' data-chunk-id='CHK-BKD-001'><strong>1) Booking Stage</strong><br>Booking Stage: 화주 예약 접수(Email/EDI/Web), 선복 확인, Booking 확정 및 Cut-off 공유. Customer Service Stream의 시작점.</div><div class='page-num'>3 / 30</div>`,
//       5: `<h2>1. Module Overview</h2><div class='chunk-hl' data-chunk-id='CHK-BKD-002'><strong>Booking Creation</strong><br>Booking Creation: 검증된 Booking 정보 기반으로 시스템에 공식 Booking 생성, 고유 Booking No. 부여, VVD/Equipment/Rate 적용.</div><div class='chunk-hl' data-chunk-id='CHK-BKD-003'><strong>Downstream Processes</strong><br>Terminal EDI 전송, 세관 신고 준비, B/L Draft 생성, 공컨 Release Order 발행, Pre-departure Control 연계.</div><div class='page-num'>5 / 30</div>`,
//       6: `<h2>1.2 Module Relationship</h2><div class='chunk-hl' data-chunk-id='CHK-BKD-004'>BKD는 SNM(라우트), SKD(스케줄), FRC(운임) 모듈에 의존하며, 결과는 FAR(청구), CBP(수익), DND(체화료), MOV(이동) 모듈로 전달됨.</div><div class='page-num'>6 / 30</div>`,
//       20: `<h2>3.1.1 Booking Creation</h2><div class='chunk-hl' data-chunk-id='CHK-BKD-005'>Booking Master 필수 입력: Shipping Party, Contract No., VVD/ETD, Booking Route(POR/POL/POD/DEL), Commodity, Weight, Container Type/Size.</div><div class='page-num'>20 / 30</div>`,
//       23: `<h2>3.1.1.5 Entering Master</h2><div class='chunk-hl' data-chunk-id='CHK-BKD-006'>Route Info(POR/DEL/Terms)와 Sail Due Date 입력 시, POL/POD는 SNM의 최적 Ocean Route를 기반으로 자동 결정됨(Booking Save 이벤트 발생 시).</div><div class='page-num'>23 / 30</div>`,
//     },
//   },
//   'n-frc-p1': {
//     docTitle: 'Freight Rate Contract Manual',
//     totalPages: 15,
//     defaultPage: 6,
//     pages: {
//       6: `<h2>3.1 Rate Contract</h2><div class='chunk-hl active-chunk' data-chunk-id='CHK-FRC-001'>SC/RFA 계약 생성: 유효기간, Commodity, 항로(POL/POD), MQC, 운임 조건 입력 필수. 계약 상태: Draft → Active → Expired.</div><div class='chunk-hl' data-chunk-id='CHK-FRC-002'>MQC 80% 미달 시 페널티: 미달 TEU × USD 150 자동 산출. 불가항력 인정 시 면제 신청 가능.</div><div class='page-num'>6 / 15</div>`,
//       7: `<h2>3.2 Special Rate</h2><div class='chunk-hl' data-chunk-id='CHK-FRC-003'>고객 특별 요율: Base Freight 대비 Discount Rate 및 Tier Rate 매핑 테이블 참조. 우선순위: SC Rate > Tariff Rate.</div><div class='page-num'>7 / 15</div>`,
//       8: `<h2>3.3 Contract Approval</h2><div class='chunk-hl' data-chunk-id='CHK-FRC-004'>계약 승인 프로세스: 1차 심사(영업팀), 2차 심사(본사), 최종 승인 후 계약 활성화.</div><div class='page-num'>8 / 15</div>`,
//       10: `<h2>3.4 Contract Renewal</h2><div class='chunk-hl' data-chunk-id='CHK-FRC-005'>계약 갱신: 만료 30일 전 자동 알림, 조건 변경 시 신규 계약 생성.</div><div class='page-num'>10 / 15</div>`,
//     },
//   },
//   'n-snm': {
//     docTitle: 'Service Network Management Guide',
//     totalPages: 12,
//     defaultPage: 2,
//     pages: {
//       2: `<h2>1.0 Network Overview</h2><div class='chunk-hl active-chunk' data-chunk-id='CHK-SNM-001'>Service Network Management: 항로 설계, 노선 최적화, Port Pair 관리.</div><div class='page-num'>2 / 12</div>`,
//       4: `<h2>2.1 Route Planning</h2><div class='chunk-hl' data-chunk-id='CHK-SNM-002'>Route Planning: 신규 서비스 기획, 기존 노선 분석, 경쟁사 벤치마킹.</div><div class='page-num'>4 / 12</div>`,
//       8: `<h2>2.3 Port Management</h2><div class='chunk-hl' data-chunk-id='CHK-SNM-003'>Port Management: Port Code 관리, Port별 서비스 연결 정보 제공.</div><div class='page-num'>8 / 12</div>`,
//     },
//   },
//   'n-cbp': {
//     docTitle: 'Container Business Performance Manual',
//     totalPages: 10,
//     defaultPage: 3,
//     pages: {
//       3: `<h2>1.1 Performance Metrics</h2><div class='chunk-hl active-chunk' data-chunk-id='CHK-CBP-001'>Container Business Performance: TEU 실적, 수익성 분석, KPI 관리.</div><div class='page-num'>3 / 10</div>`,
//       7: `<h2>2.2 Revenue Analysis</h2><div class='chunk-hl' data-chunk-id='CHK-CBP-002'>Revenue Analysis: 월별/항로별 수익 분석, 손익분기점 도출.</div><div class='page-num'>7 / 10</div>`,
//     },
//   },
//   'n-bsa': {
//     docTitle: 'Basic Slot Allocation Guide',
//     totalPages: 8,
//     defaultPage: 2,
//     pages: {
//       2: `<h2>1.0 Slot Allocation</h2><div class='chunk-hl active-chunk' data-chunk-id='CHK-BSA-001'>Basic Slot Allocation: 선복 배분, Slot Pool 관리, Slot Usage 모니터링.</div><div class='page-num'>2 / 8</div>`,
//       5: `<h2>2.1 Allocation Rules</h2><div class='chunk-hl' data-chunk-id='CHK-BSA-002'>Allocation Rules: 고객/항로별 우선순위, Slot Limit 설정.</div><div class='page-num'>5 / 8</div>`,
//     },
//   },
// };
