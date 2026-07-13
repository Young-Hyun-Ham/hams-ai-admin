import { useState, useCallback } from 'react';
import { useBuilderStore } from '../../../../store/index';
import styles from './ChatbotSimulator.module.css';
import { useChatFlow } from '../../../../components/controllers/hooks/useChatFlow';
import {
  interpolateMessage,
  validateInput,
} from '../../../../utils/simulatorUtils';
import SimulatorHeader from './SimulatorHeader';
import MessageHistory from './MessageHistory';

function ChatbotSimulator({
  nodes,
  edges,
  isVisible,
  isExpanded,
  setIsExpanded,
  onClose,
}) {
  const {
    history,
    setHistory,
    currentId,
    currentNode,
    fixedMenu,
    isStarted,
    startSimulation,
    proceedToNextNode,
  } = useChatFlow(nodes, edges);
  const { slots, setSlots } = useBuilderStore();
  const [formData, setFormData] = useState({});

  const completeCurrentInteraction = () => {
    setHistory((prev) =>
      prev.map((item) =>
        item.nodeId === currentId ? { ...item, isCompleted: true } : item,
      ),
    );
  };

  const handleTextInputSend = (text) => {
    if (!currentNode) return;
    setHistory((prev) => [...prev, { type: 'user', message: text }]);
    let newSlots = { ...slots };
    if (currentNode.data.slot) {
      newSlots[currentNode.data.slot] = text;
      setSlots(newSlots);
    }
    proceedToNextNode(null, currentId, newSlots);
  };

  const handleOptionClick = (answer, sourceNodeId = currentId) => {
    const sourceNode = nodes.find((n) => n.id === sourceNodeId);
    if (!sourceNode) return;

    setHistory((prev) => [...prev, { type: 'user', message: answer.display }]);
    completeCurrentInteraction();

    let newSlots = { ...slots };
    if (sourceNode.data.slot && sourceNode.type === 'slotfilling') {
      newSlots[sourceNode.data.slot] = answer.value;
      setSlots(newSlots);
    }

    const sourceHandleId =
      sourceNode.type === 'branch' || sourceNode.type === 'fixedmenu'
        ? answer.value
        : null;
    proceedToNextNode(sourceHandleId, sourceNodeId, newSlots);
  };

  const handleFormInputChange = (elementName, value) => {
    setFormData((prev) => ({ ...prev, [elementName]: value }));
  };

  const handleFormMultiInputChange = (elementName, value, checked) => {
    setFormData((prev) => {
      const existingValues = prev[elementName] || [];
      const newValues = checked
        ? [...existingValues, value]
        : existingValues.filter((v) => v !== value);
      return { ...prev, [elementName]: newValues };
    });
  };

  const handleFormSubmit = () => {
    for (const element of currentNode.data.elements) {
      if (element.type === 'input' || element.type === 'date') {
        const value = formData[element.name] || '';
        if (!validateInput(value, element.validation)) {
          let alertMessage = `'${element.label}' input is not valid.`;
          if (element.validation?.type === 'today after')
            alertMessage = `'${element.label}' must be today or a future date.`;
          else if (element.validation?.type === 'today before')
            alertMessage = `'${element.label}' must be today or a past date.`;
          else if (
            element.validation?.type === 'custom' &&
            element.validation?.startDate &&
            element.validation?.endDate
          )
            alertMessage = `'${element.label}' must be between ${element.validation.startDate} and ${element.validation.endDate}.`;
          alert(alertMessage);
          return;
        }
      }
    }
    completeCurrentInteraction();
    const newSlots = { ...slots, ...formData };
    setSlots(newSlots);
    setFormData({});
    setHistory((prev) => [
      ...prev,
      { type: 'user', message: 'Form submitted.' },
    ]);
    proceedToNextNode(null, currentId, newSlots);
  };

  const handleFormDefault = () => {
    if (!currentNode || currentNode.type !== 'form') return;
    const defaultData = {};
    currentNode.data.elements.forEach((element) => {
      if (element.name && element.defaultValue !== undefined) {
        defaultData[element.name] = element.defaultValue;
      }
    });
    setFormData(defaultData);
  };

  /**
   * 그리드 행 클릭 시 호출되는 핸들러.
   * 1. 폼 상호작용 완료 처리
   * 2. 'selectedRow' 슬롯에 클릭된 행의 데이터 저장
   * 3. 다음 노드로 진행
   */
  const handleFormElementApiCall = useCallback(
    async (clickedElement) => {
      if (!currentNode || currentNode.type !== 'form') {
        return;
      }
      const element = currentNode.data.elements.find(
        (e) => e.id === clickedElement.id,
      );

      if (!element || !element.apiConfig || !element.resultSlot) {
        alert(
          'Search element is not configured correctly. (Missing API URL or Result Slot)',
        );
        return;
      }

      const { apiConfig, resultSlot } = element;
      const searchTerm = formData[element.name] || '';

      // 💡 수정: slots와 formData를 모두 포함하여 폼의 다른 필드 값을 API 파라미터로 사용할 수 있게 합니다.
      const allValues = { ...slots, ...formData, value: searchTerm };
      const method = apiConfig.method || 'POST';

      const parseOptionalParameters = () => {
        const rawOptionalParameter = element.optionalParameter?.trim();
        if (!rawOptionalParameter) return {};

        try {
          const interpolatedOptionalParameter = interpolateMessage(
            rawOptionalParameter,
            allValues,
          );
          const parsedOptionalParameter = JSON.parse(
            interpolatedOptionalParameter,
          );

          if (
            parsedOptionalParameter &&
            typeof parsedOptionalParameter === 'object' &&
            !Array.isArray(parsedOptionalParameter)
          ) {
            return parsedOptionalParameter;
          }
        } catch (error) {
          console.warn(
            'Invalid Optional Parameter JSON or interpolation error:',
            rawOptionalParameter,
            error,
          );
        }

        return {};
      };

      try {
        let interpolatedUrl = interpolateMessage(apiConfig.url, allValues);
        const optionalParameters = parseOptionalParameters();

        // Headers 처리
        const rawHeaders = apiConfig.headers || '{}';
        let interpolatedHeaders = {};
        try {
          const interpolatedHeadersString = interpolateMessage(
            rawHeaders,
            allValues,
          );
          interpolatedHeaders = JSON.parse(interpolatedHeadersString);
        } catch (e) {
          console.warn(
            'Invalid Headers JSON or interpolation error:',
            rawHeaders,
            e,
          );
        }

        const fetchOptions = {
          method: method,
          headers: {
            // 기본 Content-Type 설정 및 interpolatedHeaders 병합
            'Content-Type': 'application/json',
            ...interpolatedHeaders,
          },
        };

        if (method === 'GET') {
          // GET 요청 시 Body 필드를 제거
          delete fetchOptions.headers['Content-Type'];
          if (Object.keys(optionalParameters).length > 0) {
            const url = new URL(interpolatedUrl, window.location.origin);
            Object.entries(optionalParameters).forEach(([key, value]) => {
              url.searchParams.set(
                key,
                typeof value === 'string' ? value : JSON.stringify(value),
              );
            });
            interpolatedUrl = url.toString();
          }
        } else if (method === 'POST') {
          const interpolatedBody = interpolateMessage(
            apiConfig.bodyTemplate || '{}',
            allValues,
          );
          try {
            fetchOptions.body = JSON.stringify({
              ...JSON.parse(interpolatedBody),
              ...optionalParameters,
            });
          } catch {
            fetchOptions.body = interpolatedBody;
          }
        }

        const response = await fetch(interpolatedUrl, fetchOptions);

        if (!response.ok) {
          throw new Error(`API call failed with status ${response.status}`);
        }

        const responseData = await response.json();

        const newSlots = { ...slots, [resultSlot]: responseData };
        setSlots(newSlots);
      } catch (error) {
        console.error('Form element API call failed:', error);
        alert(`Search failed: ${error.message}`);
      }
    },
    [formData, slots, setSlots, currentNode],
  );

  const handleGridRowClick = (rowData) => {
    completeCurrentInteraction();
    // 기존 formData와 함께 selectedRow를 슬롯에 저장
    const newSlots = { ...slots, ...formData, selectedRow: rowData };
    setSlots(newSlots);
    setFormData({});
    // 사용자 액션으로 "Row selected" 메시지 추가
    setHistory((prev) => [...prev, { type: 'user', message: 'Row selected.' }]);
    proceedToNextNode(null, currentId, newSlots);
  };
  // --- 💡 [추가 끝] ---

  // <<< [추가] 엑셀 업로드 버튼 핸들러 (임시) >>>
  const handleExcelUpload = () => {
    // TODO: 실제 엑셀 업로드 및 파싱 로직 구현 필요
    alert('Excel Upload button clicked! (Logic not implemented yet)');
    // 예: 엑셀 파일 읽기 -> JSON 변환 -> setFormData(jsonData)
  };
  // <<< [추가 끝] >>>

  if (!isVisible) return null;

  return (
    <div className={styles.modalOverlay} onMouseDown={onClose}>
      <div
        className={`${styles.modalPanel} ${isExpanded ? styles.expanded : ''}`}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div
          className={`${styles.simulator} ${isExpanded ? styles.expanded : ''}`}
        >
          <SimulatorHeader
            isVisible={isVisible}
            isExpanded={isExpanded}
            setIsExpanded={setIsExpanded}
            onStart={() => startSimulation()}
            onClose={onClose}
          />

          {fixedMenu && (
            <div className={styles.fixedMenuContainer}>
              <p className={styles.fixedMenuTitle}>{fixedMenu.content}</p>
              <div className={styles.fixedMenuButtons}>
                {fixedMenu.replies?.map((reply) => (
                  <button
                    key={reply.value}
                    className={styles.fixedMenuButton}
                    onClick={() => handleOptionClick(reply, fixedMenu.nodeId)}
                  >
                    {reply.display}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!isStarted ? (
            <div className={styles.history}>
              <div className={styles.startScreen}></div>
            </div>
          ) : (
            <MessageHistory
              history={history}
              nodes={nodes}
              onOptionClick={handleOptionClick}
              handleFormSubmit={handleFormSubmit}
              handleFormDefault={handleFormDefault}
              formData={formData}
              handleFormInputChange={handleFormInputChange}
              handleFormMultiInputChange={handleFormMultiInputChange}
              handleGridRowClick={handleGridRowClick}
              onExcelUpload={handleExcelUpload}
              handleFormElementApiCall={handleFormElementApiCall}
            />
          )}
          {/* 
          <UserInput
            currentNode={currentNode}
            isStarted={isStarted}
            onTextInputSend={handleTextInputSend}
            onOptionClick={handleOptionClick}
          />
          */}
        </div>
      </div>
    </div>
  );
}

export default ChatbotSimulator;
