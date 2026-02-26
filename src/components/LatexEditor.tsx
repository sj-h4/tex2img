"use client";

import CodeMirror from "@uiw/react-codemirror";
import { StreamLanguage } from "@codemirror/language";
import { stex } from "@codemirror/legacy-modes/mode/stex";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRender: () => void;
}

export function LatexEditor({ value, onChange, onRender }: LatexEditorProps) {
  const renderKeymap = keymap.of([
    {
      key: "Mod-Enter",
      run: () => {
        onRender();
        return true;
      },
    },
  ]);

  return (
    <div className="flex h-full flex-col">
      <CodeMirror
        value={value}
        onChange={onChange}
        theme={oneDark}
        extensions={[StreamLanguage.define(stex), renderKeymap]}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          highlightActiveLine: true,
          indentOnInput: true,
        }}
        className="flex-1 overflow-auto text-sm"
        style={{ height: "100%" }}
      />
    </div>
  );
}
