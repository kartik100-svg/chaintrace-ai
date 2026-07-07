import { useRef, useState } from 'react'
import { useCase } from '../../state/CaseContext.jsx'
import Card from '../ui/Card.jsx'
import Button from '../ui/Button.jsx'
import ViewHead from '../ui/ViewHead.jsx'

export default function Ingest() {
  const { state, processFiles, loadSample, resetCase } = useCase()
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return
    processFiles(Array.from(fileList))
  }

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Step 1 of 6"
        title="Upload & Parse IPDR Logs"
        desc="Supports CSV, TXT (delimited) and JSON — from any telecom operator. Column names are auto-normalized regardless of schema."
        actions={
          <>
            <Button variant="ghost" onClick={resetCase}>Reset case</Button>
            <Button variant="default" onClick={loadSample}>Load sample dataset</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-3.5">
        <Card
          className={`flex flex-col items-center justify-center text-center gap-3 py-14 border-dashed transition-colors cursor-pointer
            ${dragOver ? 'border-cyan bg-inset' : 'border-line'}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => inputRef.current?.click()}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-10 h-10 text-cyan">
            <path d="M12 16V4M7 9l5-5 5 5M4 20h16" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="font-semibold text-[14px]">Drop IPDR files here, or click to browse</div>
          <div className="text-text-dim text-[12px]">.csv &nbsp;·&nbsp; .txt &nbsp;·&nbsp; .json — multiple files supported</div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".csv,.txt,.json,.tsv"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </Card>

        <Card>
          <h3 className="font-bold text-[13.5px] mb-2.5">Processing log</h3>
          <div className="font-mono text-[11.5px] leading-relaxed text-text-mid h-[240px] overflow-y-auto scrollbar-thin bg-inset border border-line-soft rounded-md p-3">
            {state.isProcessing || state.ingestLog.length > 0 ? (
              state.ingestLog.map((line, i) => (
                <div key={i} className={line.startsWith('ERROR') ? 'text-red' : ''}>
                  <span className="text-text-dim2">[{String(i + 1).padStart(2, '0')}]</span> {line}
                </div>
              ))
            ) : (
              <div className="text-text-dim2">Waiting for a dataset — upload files or load the sample to begin.</div>
            )}
          </div>

          {state.ingestSummary && (
            <div className="mt-3 pt-3 border-t border-line-soft text-[12px] text-text-mid space-y-1">
              {state.ingestSummary.map((s) => (
                <div key={s.name} className="flex justify-between">
                  <span className="text-text-hi font-medium truncate mr-2">{s.name}</span>
                  <span className="font-mono text-text-dim flex-shrink-0">{s.count.toLocaleString()} rows</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <PipelineStrip active={state.records.length > 0} />
    </div>
  )
}

function PipelineStrip({ active }) {
  const steps = ['Upload IPDR', 'Parse & Normalize', 'Extract A/B Parties', 'Communication Graph', 'AI Detection', 'Dashboard']
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`px-3 py-1.5 rounded-md border text-[11.5px] font-medium ${active ? 'border-cyan-dim bg-inset text-cyan' : 'border-line text-text-dim'}`}>
            {s}
          </div>
          {i < steps.length - 1 && <span className="text-text-dim2">→</span>}
        </div>
      ))}
    </div>
  )
}
