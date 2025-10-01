import React from 'react';
import { Editor } from '@monaco-editor/react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
}) => {
  const handleEditorChange = (value: string | undefined) => {
    onChange(value || '');
  };

  return (
    <div style={{ height: '100%' }}>
      <Editor
        height="100%"
        language="mermaid"
        value={value}
        onChange={handleEditorChange}
        theme="mermaid-light-custom"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
          lineNumbers: 'on',
          scrollBeyondLastLine: true,
          padding: { top: 16, bottom: 16 },
          fontFamily: 'Consolas, Monaco, monospace',
          cursorBlinking: 'blink',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          bracketPairColorization: { enabled: true },
          renderLineHighlight: 'all',
          selectionHighlight: true,
          contextmenu: true,
          mouseWheelZoom: true,
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 12,
            horizontalScrollbarSize: 12,
            useShadows: false,
            verticalHasArrows: false,
            horizontalHasArrows: false,
          },
          overviewRulerBorder: false,
          scrollBeyondLastColumn: 5,
        }}
        beforeMount={(monaco) => {
          // Configurar el lenguaje Mermaid
          monaco.languages.register({ id: 'mermaid' });
          
          monaco.languages.setMonarchTokensProvider('mermaid', {
            tokenizer: {
              root: [
                [/\bclassDiagram\b/, 'keyword'],
                [/\bclass\b/, 'keyword'],
                [/\b%%.*$/, 'comment'],
                [/[{}]/, 'delimiter.bracket'],
                [/\b[A-Z][a-zA-Z0-9_]*\b/, 'class-name'], // Nombres de clase en PascalCase (verde)
                [/[+\-][a-zA-Z_$][a-zA-Z0-9_$]*/, 'attribute'], // Atributos con + o - (rosado)
                [/[a-zA-Z_$][a-zA-Z0-9_$]*\s*:/, 'attribute'], // Atributos seguidos de :
                [/\d+/, 'number'],
                [/".*?"/, 'string'],
                [/'.*?'/, 'string'],
                [/[=:]/, 'operator'],
                [/:[^+\-{}\s]*/, 'type'], // Tipos de datos después de :
                [/\(\)/, 'delimiter.parenthesis'],
                [/[a-zA-Z_$][a-zA-Z0-9_$]*/, 'identifier'], // Identificadores generales
              ],
            },
          });

          // Definir colores personalizados
          monaco.editor.defineTheme('mermaid-light-custom', {
            base: 'vs',
            inherit: true,
            rules: [
              { token: 'keyword', foreground: '0066cc', fontStyle: 'bold' }, // Azul para palabras clave
              { token: 'class-name', foreground: '228B22', fontStyle: 'bold' }, // Verde para nombres de clase
              { token: 'attribute', foreground: 'E91E63', fontStyle: 'bold' }, // Rosado para atributos
              { token: 'comment', foreground: '808080', fontStyle: 'italic' }, // Gris para comentarios
              { token: 'string', foreground: '0066cc' }, // Azul para strings
              { token: 'number', foreground: 'FF6600' }, // Naranja para números
              { token: 'operator', foreground: '000000' }, // Negro para operadores
              { token: 'delimiter.bracket', foreground: '000000' }, // Negro para llaves
              { token: 'delimiter.parenthesis', foreground: '000000' }, // Negro para paréntesis
              { token: 'type', foreground: '9932CC', fontStyle: 'bold' }, // Púrpura para tipos
              { token: 'identifier', foreground: '333333' }, // Gris oscuro para identificadores
            ],
            colors: {
              'editor.background': '#ffffff',
              'editor.foreground': '#000000',
              'editor.lineHighlightBackground': '#f0f8ff',
              'editor.selectionBackground': '#add6ff',
              'editorCursor.foreground': '#000000',
              'editorLineNumber.foreground': '#999999',
              'editorLineNumber.activeForeground': '#000000',
            }
          });
        }}
      />
    </div>
  );
};
