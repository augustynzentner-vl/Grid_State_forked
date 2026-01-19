"use client";
import "ag-grid-enterprise";
import React, {
  cloneElement,
  StrictMode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";

import type {
  ColDef,
  ColumnState,
  GridPreDestroyedEvent,
  GridReadyEvent,
  GridState,
  RowSelectionOptions,
  StateUpdatedEvent,
} from "ag-grid-community";
import {
  ClientSideRowModelModule,
  GridStateModule,
  ModuleRegistry,
  NumberFilterModule,
  PaginationModule,
  RowSelectionModule,
  ColumnApiModule,
  ValidationModule,
} from "ag-grid-community";
import {
  CellSelectionModule,
  ColumnsToolPanelModule,
  FiltersToolPanelModule,
  PivotModule,
  SetFilterModule,
} from "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";

import type { IOlympicData } from "./interfaces";
import "./styles.css";

ModuleRegistry.registerModules([
  NumberFilterModule,
  RowSelectionModule,
  GridStateModule,
  PaginationModule,
  ClientSideRowModelModule,
  ColumnsToolPanelModule,
  FiltersToolPanelModule,
  SetFilterModule,
  CellSelectionModule,
  PivotModule,
  ColumnApiModule,
  ValidationModule /* Development Only */,
]);

const getLocalStorageGridState = (key: string) => {
  const gridState = window.localStorage.getItem(key);
  return typeof gridState === "string" ? JSON.parse(gridState) : null;
};

const setLocalStorageGridState = (key?: string, state?: GridState) => {
  key && state && window.localStorage.setItem(key, JSON.stringify(state));
};

const GridExample = ({
  persistColumnStateKey,
}: {
  persistColumnStateKey?: string;
}) => {
  const initialGridState = useMemo(() => {
    if (!persistColumnStateKey) {
      return;
    }
    console.log("state!", getLocalStorageGridState(persistColumnStateKey));
    return getLocalStorageGridState(persistColumnStateKey);
  }, [persistColumnStateKey]);

  const gridRef = useRef<AgGridReact<IOlympicData>>(null);
  const containerStyle = useMemo(() => ({ width: "100%", height: "100%" }), []);
  const gridStyle = useMemo(() => ({ height: "100%", width: "100%" }), []);
  const [rowData, setRowData] = useState<IOlympicData[]>();

  // OK!
  // const [columnDefs, setColumnDefs] = useState<ColDef[]>([
  //   { field: "athlete", minWidth: 150 },
  //   { field: "age", maxWidth: 90 },
  //   { field: "country", minWidth: 150 },
  //   { field: "year", maxWidth: 90 },
  //   { field: "date", minWidth: 150 },
  //   { field: "sport", minWidth: 150 },
  //   { field: "gold" },
  //   { field: "silver" },
  //   { field: "bronze" },
  //   { field: "total" },
  // ]);
  // OK!

  // NOT WORKING (not restoring state)
  // Overwrite columns after couple second (ignores initial state)
  // comment out and use columns from state
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
  useEffect(() => {
    setTimeout(
      () =>
        setColumnDefs([
          { field: "athlete", minWidth: 150 },
          { field: "age", maxWidth: 90 },
          { field: "country", minWidth: 150 },
          { field: "year", maxWidth: 90 },
          { field: "date", minWidth: 150 },
          { field: "sport", minWidth: 150 },
          { field: "gold" },
          { field: "silver" },
          { field: "bronze" },
          { field: "total" },
        ]),
      3000
    );
  }, []);
  // NOT WORKING

  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: 1,
      minWidth: 100,
      filter: true,
      enableRowGroup: true,
      enablePivot: true,
      enableValue: true,
    };
  }, []);
  const rowSelection = useMemo<RowSelectionOptions>(
    () => ({
      mode: "multiRow",
    }),
    []
  );

  const onGridReady = useCallback((params: GridReadyEvent<IOlympicData>) => {
    fetch("https://www.ag-grid.com/example-assets/olympic-winners.json")
      .then((resp) => resp.json())
      .then((data: IOlympicData[]) => setRowData(data));
  }, []);

  const persistColumnState = useCallback(
    (params: StateUpdatedEvent) => {
      persistColumnStateKey &&
        setLocalStorageGridState(persistColumnStateKey, params.state);
    },
    [persistColumnStateKey]
  );

  return (
    <div style={containerStyle}>
      <div className="example-wrapper">
        <div style={gridStyle}>
          <AgGridReact<IOlympicData>
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            sideBar={true}
            pagination={true}
            rowSelection={rowSelection}
            suppressColumnMoveAnimation={true}
            onGridReady={onGridReady}
            onStateUpdated={persistColumnState}
            initialState={initialGridState}
          />
        </div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(
  <StrictMode>
    <GridExample persistColumnStateKey="MY_GRID_STORAGE_KEY" />
  </StrictMode>
);
