# Front-end Rules & Shared Components for ai-admin-console

## General Front-end Rules

1. **Component Structure**
   - Use functional components and React hooks.
   - Place shared/reusable components in `src/components/common/`.

## ag-Grid Usage Rules & Shared Components

### 1. General ag-Grid Rules

- **Column Definitions:**
  - Define columns in a separate file or inside the component, always use the ColDef type from ag-grid-community.
  - Explicitly set `field`, `headerName`, `width`, `minWidth`, `maxWidth`, `editable`, `sortable`, `filter`, `cellRenderer`, `cellEditor`.
  - Use consistent snake_case or camelCase for field names.
- **Column Types:**
  - Use pre-defined columnTypes in `src/lib/grid/defaultGridOptions.ts` such as: `dateColumn`, `dateTimeColumn`, `numberColumn`, `currencyColumn`, `checkboxColumn`, `selectColumn`, `radioColumn`, `singleRadioColumn`, `multiSelectColumn`, `deleteIcon`, `actionStatus`, `range`, `chipCell`, `switchCell`, `selectAndTextCell`.
  - Extend columnTypes if needed for your use case.
- **Required Field:**
  - Add `required: true` to ColDef to show a \* in the header and enable automatic empty value validation.
- **Cell Renderer/Editor:**
  - Use shared cell renderer/editor components for consistent UI and logic.
  - Register these components via the `frameworkComponents` prop of AgGridReact.
- **No Rows Overlay:**
  - Use `CustomNoRowsOverlay` to display a message when there is no data.
- **Row Selection:**
  - Use `rowSelection: 'single' | 'multiple'` as needed.
- **Context:**
  - Pass shared handler functions via the `context` prop so cell renderer/editor can call them.

### 2. Shared Cell Renderer/Editor Components

| Component                    | Type     | Purpose                                             |
| ---------------------------- | -------- | --------------------------------------------------- |
| `SelectBoxCellRenderer`      | Renderer | Display label for select value, supports options    |
| `SelectBoxCellEditor`        | Editor   | Popup to select value from options                  |
| `RadioCellRenderer`          | Renderer | Show radio button for row selection (single select) |
| `RadioGroupRenderer`         | Renderer | Show radio group in cell, select value              |
| `ChipCellRenderer`           | Renderer | Show colored chip by value, for status/tag          |
| `SwitchCellRenderer`         | Renderer | Show on/off switch in cell                          |
| `RangeCellEditor`            | Editor   | Input for value range (from - to)                   |
| `RangeCellRenderer`          | Renderer | Display value range (from ~ to)                     |
| `AgMultiSelectCell.Renderer` | Renderer | Show multiple values as chips in cell               |
| `AgMultiSelectCell.Editor`   | Editor   | Popup to select multiple values as checkboxes       |
| `SelectAndTextCellRenderer`  | Renderer | Combine select and input text, for special fields   |
| `ActiveBadgeRenderer`        | Renderer | Show active/inactive status as chip                 |
| `ActiveEditor`               | Editor   | Popup to select active/inactive status              |
| `DeleteButtonRenderer`       | Renderer | Show delete row button                              |
| `CustomNoRowsOverlay`        | Overlay  | Show when there is no data                          |

### 3. ag-Grid Usage Example

```tsx
import { AgGridReact } from 'ag-grid-react';
import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { SelectBoxCellRenderer, SelectBoxCellEditor, ChipCellRenderer } from '@/components/grid';

const columnDefs = [
  { field: 'name', headerName: 'Name', minWidth: 120, editable: true },
  { field: 'status', headerName: 'Status', cellRenderer: ChipCellRenderer, type: 'chipCell' },
  { field: 'type', headerName: 'Type', cellRenderer: SelectBoxCellRenderer, cellEditor: SelectBoxCellEditor, editable: true, type: 'selectColumn', options: [...] },
  // ...
];

<AgGridReact
  columnDefs={columnDefs}
  defaultColDef={defaultGridOptions.defaultColDef}
  frameworkComponents={{
    SelectBoxCellRenderer,
    SelectBoxCellEditor,
    ChipCellRenderer,
    // ...
  }}
  // ...other grid options
/>;
```

### 4. ag-Grid Best Practices & Rules

- **Never define cellRenderer/editor inline in columnDefs, always extract to a separate component.**
- **Always pass all necessary props to cell renderer/editor via params or context.**
- **Do not put side-effect logic in cell renderer/editor, only handle UI and emit events.**
- **Validate input data at the form or grid level, not inside cell renderer/editor.**
- **Use columnTypes and defaultColDef to reduce config duplication.**
- **Use ag-Grid standard CSS classes and add custom classes only if needed.**
- **Always check performance when grid has many rows/columns, avoid unnecessary rendering.**

---

_See more details about cell renderer/editor components in `src/components/grid/` and columnTypes in `src/lib/grid/defaultGridOptions.ts`._

- **Purpose:** Loading spinner overlay.
- **Props:** `loading`, `variant`, `zIndex`
- **Usage:**
  ```tsx
  <AppLoadingOverlay loading={isLoading} />
  ```

### 7. `SearchArea`

- **Purpose:** Form wrapper for search/filter inputs, select, etc. This component already have search buton and reset icon,
- **Props:** `onSubmit`, `onReset`, `px`, `gap`
- **Usage:**
  ```tsx
  <SearchArea onSubmit={handleSearch}>
    <InputWithLabel label="Keyword" />
  </SearchArea>
  ```

### 8. `DatePicker` / `DateRangePicker`

- **Purpose:** Date selection controls.
- **Props:** `label`, `value`, `onChange`, ...
- **Usage:**
  ```tsx
  <DatePicker value={date} onChange={setDate} />
  <DateRangePicker ... />
  ```

### 9. `RadioGroupRenderer`

- **Purpose:** Radio group for ag-Grid cell rendering.
- **Props:** `values`, ...ag-Grid params
- **Usage:**
  ```tsx
  <AgGridReact ... frameworkComponents={{ radioGroupRenderer: RadioGroupRenderer }} />
  ```

### 10. `NumberSpinner`

- **Purpose:** Numeric input with increment/decrement.
- **Props:** `label`, `size`, ...
- **Usage:**
  ```tsx
  <NumberSpinner label="Quantity" />
  ```

### 11. `Chip`

- **Purpose:** Colored label chip.
- **Props:** `label`, `backgroundColor`, ...MUI ChipProps
- **Usage:**
  ```tsx
  <Chip label="Info" backgroundColor="#2196f3" />
  ```

---

## Shared/Common Components List

Below is a complete list of shared/common components in `src/components/common/`:

| Component                    | Description                                                    |
| ---------------------------- | -------------------------------------------------------------- |
| `AppCollapse`                | Collapsible section with title and content                     |
| `AppLoadingOverlay`          | Loading spinner overlay (fullscreen/container)                 |
| `Chip`                       | Colored label chip (customizable)                              |
| `CodeSubcodeGroup`           | Select group for code/subcode with react-hook-form integration |
| `DatePicker`                 | Date picker input with calendar popup                          |
| `DateRangePicker`            | Date range picker input with calendar popup                    |
| `FooterArea`                 | Footer area with timestamp and actions                         |
| `ImagePreviewModal`          | Modal for previewing images                                    |
| `Input` / `InputWithLabel`   | Text input with optional label and max length                  |
| `MultiSelectWithLabel`       | Multi-select dropdown with chips and label                     |
| `NumberSpinner`              | Numeric input with increment/decrement buttons                 |
| `RadioGroupRenderer`         | Radio group for ag-Grid or forms                               |
| `SearchArea`                 | Form wrapper for search/filter inputs                          |
| `SectionArea`                | Layout wrapper for page/section content                        |
| `SegmentedTabs`              | Tab navigation for switching views                             |
| `Select` / `SelectWithLabel` | Select dropdown with label and options                         |
| `AgGridCellRender`           | Custom cell renderer for grid cells                            |
| `ChipCellRenderer`           | Renders a colored chip in grid cell                            |
| `CustomNoRowsOverlay`        | Shows message when no rows in grid                             |
| `MultiSelect`                | Multi-select cell editor for grid                              |
| `PaperAgGrid`                | Paper-styled ag-Grid wrapper                                   |
| `RadioCellRenderer`          | Renders radio button in grid cell                              |
| `RangeCellEditor`            | Editor for value ranges (from-to)                              |
| `RangeCellRenderer`          | Displays value range in cell                                   |
| `SelectAndTextCellRenderer`  | Combines select and text input in cell                         |
| `SelectBoxCellEditor`        | Popup select editor for grid                                   |
| `SelectBoxCellRenderer`      | Renders select value as label in cell                          |
| `StatusBadgeRenderer`        | Shows status as badge in cell                                  |
| `StatusChip`                 | Shows status as colored chip                                   |
| `StatusEditor`               | Editor for status (active/inactive)                            |
| `SwitchCellRenderer`         | Renders a switch (toggle) in cell                              |

## Main Components (src/components)

Below is a list of main UI components (excluding /common and /grid):

| Component            | Description (EN)                        |
| -------------------- | --------------------------------------- |
| `AppShell`           | Main layout shell                       |
| `AuthGuard`          | Authentication guard for routes         |
| `BreadcrumbLayout`   | Layout with breadcrumbs                 |
| `CategoryMenuTree`   | Category tree menu                      |
| `CategoryMenuTreeUI` | UI for category menu tree               |
| `FloatingChatButton` | Floating button for chat                |
| `GridPagination`     | Pagination controls for grid            |
| `I18nProvider`       | i18n context provider                   |
| `KeywordAnswer`      | Keyword-based answer UI                 |
| `MainAppBar`         | Main application app bar                |
| `MainCard`           | Card component for main navigation      |
| `MainLanding`        | Main landing page layout                |
| `NestedDropdownMenu` | Dropdown menu with nesting              |
| `Providers`          | App-wide providers (theme, alert, etc.) |
| `SideNavigation`     | Side navigation drawer                  |
| `Snackbar`           | Snackbar notification                   |
| `TagInput`           | Input for tags                          |
| `UserQuery`          | User query management UI                |

---

## Multi-language (i18n) Usage Example

All user-facing text should use the translation hook for multi-language support:

```tsx
import { useTranslation } from 'react-i18next';
const { t } = useTranslation();
return <span>{t('ICD00011')}</span>;
```

Add translation keys (e.g., `ICD00011`) to your i18n resource files for each language.

> **How to use:**
>
> - Import from `@/components/common/ComponentName`.
> - Pass required props as shown in the interface or usage examples above.
> - Compose these components to build forms, filters, layouts, and UI sections.

---

```tsx
import { AgGridReact } from 'ag-grid-react';
import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { SelectBoxCellRenderer, SelectBoxCellEditor, ChipCellRenderer } from '@/components/grid';

const columnDefs = [
  { field: 'name', headerName: 'Name', minWidth: 120, editable: true },
  { field: 'status', headerName: 'Status', cellRenderer: ChipCellRenderer, type: 'chipCell' },
  { field: 'type', headerName: 'Type', cellRenderer: SelectBoxCellRenderer, cellEditor: SelectBoxCellEditor, editable: true, type: 'selectColumn', options: [...] },
  // ...
];

<AgGridReact
  columnDefs={columnDefs}
  defaultColDef={defaultGridOptions.defaultColDef}
  frameworkComponents={{
    SelectBoxCellRenderer,
    SelectBoxCellEditor,
    ChipCellRenderer,
    // ...
  }}
  // ...other grid options
/>;
```
