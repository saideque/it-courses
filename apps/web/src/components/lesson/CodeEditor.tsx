'use client'
import Editor from '@monaco-editor/react'
import { Button } from '@/components/ui/Button'
import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'

interface CodeEditorProps {
  language: string
  starterCode: string
  onSubmit: (code: string) => Promise<void>
  isLoading?: boolean
}

export function CodeEditor({ language, starterCode, onSubmit, isLoading }: CodeEditorProps) {
  const [code, setCode] = useState(starterCode)

  const monacoLanguage = language === 'javascript' ? 'javascript'
    : language === 'typescript' ? 'typescript'
    : language === 'python' ? 'python'
    : language === 'java' ? 'java'
    : language === 'cpp' ? 'cpp'
    : language === 'css' ? 'css'
    : language === 'html' ? 'html'
    : 'plaintext'

  return (
    <div className="flex flex-col h-full bg-[#16161E] rounded-card overflow-hidden border border-border">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-bg-elevated">
        <span className="text-xs text-text-muted font-mono">{language}</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCode(starterCode)} title="Сбросить">
            <RotateCcw size={13} />
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void onSubmit(code)}
            disabled={isLoading}
            className="gap-1.5"
          >
            <Play size={13} />
            {isLoading ? 'Запуск...' : 'Запустить'}
          </Button>
        </div>
      </div>

      {/* Monaco */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={monacoLanguage}
          value={code}
          onChange={v => setCode(v ?? '')}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: '"JetBrains Mono", monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'line',
            tabSize: 2,
            wordWrap: 'on',
            padding: { top: 12 },
          }}
        />
      </div>
    </div>
  )
}
