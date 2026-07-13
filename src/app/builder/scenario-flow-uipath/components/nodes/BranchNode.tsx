import { Handle, Position, type NodeProps } from 'reactflow';
import { useTranslation } from 'react-i18next';

import styles from './ChatNodes.module.css';
import { useBuilderStore } from '../../../store';
import NodeWrapper from './NodeWrapper';

type BranchCondition = {
  id?: string;
  slot?: string;
  operator?: string;
  valueType?: string;
  value?: string;
};

type BranchReply = {
  display?: string;
  value?: string;
};

type BranchNodeData = {
  content?: string;
  evaluationType?: string;
  conditions?: BranchCondition[];
  replies?: BranchReply[];
  flowCollapsed?: boolean;
  flowBranchHeight?: number;
  flowBranchCaseTops?: number[];
  flowBranchCaseHeights?: number[];
  flowBranchWidth?: number;
};

type BranchLane = {
  id: string;
  label: string;
  subtitle: string;
  handleId?: string;
  isDefault?: boolean;
};

const getConditionLabel = (condition: BranchCondition) => {
  const slot = condition.slot ? `{${condition.slot}}` : '{slot}';
  const operator = condition.operator || '=';
  const value =
    condition.valueType === 'slot'
      ? `{${condition.value || 'slot'}}`
      : `'${condition.value || ''}'`;

  return `${slot} ${operator} ${value}`;
};

function BranchNode({ id, data }: NodeProps<BranchNodeData>) {
  const { t } = useTranslation();
  const nodeColor = useBuilderStore((state) => state.nodeColors.branch);
  const textColor = useBuilderStore((state) => state.nodeTextColors.branch);

  const conditions = Array.isArray(data.conditions) ? data.conditions : [];
  const replies = Array.isArray(data.replies) ? data.replies : [];
  const isConditionType = data.evaluationType === 'CONDITION';
  const branchLanes: BranchLane[] = isConditionType
    ? [
        ...conditions.map((condition, index) => ({
          id: condition.id || replies[index]?.value || `condition-${index}`,
          label: getConditionLabel(condition),
          subtitle: `${t('Condition')} ${index + 1}`,
          handleId:
            replies[index]?.value || condition.id || `condition-${index}`,
        })),
        {
          id: 'default',
          label: t('Default'),
          subtitle: t('Fallback'),
          isDefault: true,
        },
      ]
    : replies.length > 0
      ? replies.map((reply, index) => ({
          id: reply.value || `reply-${index}`,
          label: reply.display || reply.value || `${t('Button')} ${index + 1}`,
          subtitle: `${t('Button')} ${index + 1}`,
          handleId: reply.value || `reply-${index}`,
        }))
      : [
          {
            id: 'default',
            label: t('Default'),
            subtitle: t('Fallback'),
            isDefault: true,
          },
        ];

  const branchWidth = data.flowBranchWidth || 300;
  const branchHeight = data.flowBranchHeight || 220;
  const caseTops = Array.isArray(data.flowBranchCaseTops)
    ? data.flowBranchCaseTops
    : [];
  const caseHeights = Array.isArray(data.flowBranchCaseHeights)
    ? data.flowBranchCaseHeights
    : [];
  const customHandles = data.flowCollapsed ? (
    <></>
  ) : (
    <>
      {branchLanes.map((lane, index) => (
        <Handle
          key={lane.id}
          type="source"
          position={Position.Bottom}
          id={lane.handleId}
          style={{
            bottom: 'auto',
            left: '50%',
            top: `${(caseTops[index] || 132) + 38}px`,
            background: lane.isDefault ? '#ef4444' : '#475569',
          }}
        />
      ))}
    </>
  );

  return (
    <NodeWrapper
      id={id}
      typeLabel={t('Condition Branch')}
      icon={null}
      nodeColor={nodeColor}
      textColor={textColor}
      handles={customHandles}
      customClassName={`${styles.branchGroupNodeWrapper} ${
        data.flowCollapsed ? styles.branchGroupNodeCollapsed : ''
      }`}
      style={{
        width: branchWidth,
        minHeight: data.flowCollapsed ? undefined : branchHeight,
      }}
    >
      <div className={styles.branchGroupBody}>
        <div className={styles.branchGroupSummary}>
          <div className={styles.branchGroupMeta}>
            <span className={styles.branchGroupLabel}>
              {t('Evaluation Type')}
            </span>
            <span className={styles.branchGroupBadge}>
              {isConditionType ? t('Conditions') : t('Buttons')}
            </span>
          </div>
          <div className={styles.branchGroupText}>
            {data.content || `${t('No branch text added')}.`}
          </div>
        </div>

        <div className={styles.branchCaseList}>
          {branchLanes.map((lane, index) => (
            <div
              key={lane.id}
              className={`${styles.branchCasePanel} ${
                lane.isDefault ? styles.branchCaseDefault : ''
              }`}
              style={{
                minHeight: caseHeights[index] || 94,
              }}
            >
              <div className={styles.branchCaseHeader}>
                <span className={styles.branchCaseIcon}>
                  {lane.isDefault ? 'x' : '✓'}
                </span>
                <span className={styles.branchCaseLabel}>{lane.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </NodeWrapper>
  );
}

export default BranchNode;
