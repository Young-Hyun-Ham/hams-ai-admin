type ComboOption = { label: string; value: string };
type ComboOptions = {
  Attributes: ComboOption[];
  Properties: ComboOption[];
  AttributesProps: ComboOption[];
};

export async function loadBpmnToolkit() {
  // load all BPMN ecosystem
  const [
    modelerMod,
    {
      BpmnPropertiesPanelModule,
      BpmnPropertiesProviderModule,
      createCustomPropsModule,
      CustomModule,
    },
    camundaModdle,
  ] = await Promise.all([
    import('anx-bpmn-js/lib/Modeler'),
    import('anx-bpmn-js-properties-panel'),
    import('camunda-bpmn-moddle/resources/camunda.json'),
  ]);

  let ColorPickerModule: any;
  try {
    const m = await import('bpmn-js-color-picker');
    ColorPickerModule = m.default || m;
  } catch {
    console.warn(
      'bpmn-js-color-picker module not found, skipping color picker integration.',
    );
  }

  const BpmnModeler = (modelerMod as any).default || (modelerMod as any);

  // const defaultComboOptions: ComboOptions = {
  //   Attributes: [
  //     { label: 'Booking', value: 'BK' },
  //     { label: 'Container', value: 'CN' },
  //     { label: 'Final', value: 'FN' },
  //   ],
  //   Properties: [
  //     { label: 'Booking', value: 'BK' },
  //     { label: 'Container', value: 'CN' },
  //     { label: 'Final', value: 'FN' },
  //   ],
  //   AttributesProps: [
  //     { label: 'Booking', value: 'BK' },
  //     { label: 'Container', value: 'CN' },
  //     { label: 'Final', value: 'FN' },
  //   ],
  // };

  // const comboOptions: ComboOptions = defaultComboOptions;
  //   try {
  //     const res = await fetch('/api/combo-options');
  //     if (!res.ok)
  //       throw new Error(`Failed to fetch combo options (${res.status})`);
  //     const data = await res.json();
  //     comboOptions = {
  //       Attributes: Array.isArray(data?.Attributes)
  //         ? data.Attributes
  //         : defaultComboOptions.Attributes,
  //       Properties: Array.isArray(data?.Properties)
  //         ? data.Properties
  //         : defaultComboOptions.Properties,
  //       AttributesProps: Array.isArray(data?.AttributesProps)
  //         ? data.AttributesProps
  //         : defaultComboOptions.AttributesProps,
  //     };
  //   } catch (err) {
  //     console.warn(
  //       '[useBpmnLazyLoader] Falling back to default combo options.',
  //       err,
  //     );
  //   }

  const additionalModules = [
    BpmnPropertiesPanelModule,
    BpmnPropertiesProviderModule,
  ];

  if (ColorPickerModule) additionalModules.push(ColorPickerModule);

  return {
    BpmnModeler,
    additionalModules,
    moddleExtensions: {
      //   camunda: camundaModdle.default || camundaModdle,
      CustomModule,
    },
    createCustomPropsModule,
  };
}
