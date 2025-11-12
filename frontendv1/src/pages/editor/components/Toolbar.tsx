import React from 'react';

interface ToolbarProps {
  onSave: () => void;
  onParse: () => void;
  onUseAI: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  onTogglePanels: () => void;
  onResetPanels: () => void;
  onToggleSidebar: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isSaving: boolean;
  isSidebarHidden: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onSave,
  onParse,
  onUseAI,
  onUndo,
  onRedo,
  onExport,
  onTogglePanels,
  onResetPanels,
  onToggleSidebar,
  canUndo,
  canRedo,
  isSaving,
  isSidebarHidden,
}) => {
  return (
    <div className="toolbar">
      {/* Botones de historial */}
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className={`toolbar-button ${!canUndo ? 'disabled' : ''}`}
        title="Deshacer"
      >
        ↶
      </button>
      
      <button
        onClick={onRedo}
        disabled={!canRedo}
        className={`toolbar-button ${!canRedo ? 'disabled' : ''}`}
        title="Rehacer"
      >
        ↷
      </button>

      <div className="toolbar-separator" />

      {/* Botón de guardar */}
      <button
        onClick={onSave}
        disabled={isSaving}
        className={`save-button ${isSaving ? 'disabled' : ''}`}
      >
        {isSaving ? 'Guardando...' : 'Guardar'}
      </button>

      <button
        onClick={onParse}
        className="toolbar-button"
        title="Parsear diagrama y mostrar AST en consola"
      >
        🧩 Parsear
      </button>

      <div className="toolbar-separator" />

      {/* Botón de exportar */}
      <button
        onClick={onExport}
        className="export-button"
        title="Exportar diagrama"
      >
        📥 Exportar
      </button>

      <div className="toolbar-separator" />

      {/* Botones de layout */}
      <button
        onClick={onToggleSidebar}
        className={`toolbar-button ${isSidebarHidden ? 'active' : ''}`}
        title={isSidebarHidden ? "Mostrar sidebar principal" : "Ocultar sidebar principal"}
      >
        {isSidebarHidden ? '👁️' : '🙈'}
      </button>
      <button
        onClick={onTogglePanels}
        className="toolbar-button"
        title="Alternar paneles"
      >
        ⬌
      </button>
      <button
        onClick={onResetPanels}
        className="toolbar-button"
        title="Resetear paneles (50/50)"
      >
        ⚏
      </button>

      {/* Botón de IA */}
      <button
        onClick={onUseAI}
        className="ai-button"
      >
        ✨ Use AI
      </button>
    </div>
  );
};
