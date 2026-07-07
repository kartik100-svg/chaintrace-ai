import React, { createContext, useCallback, useContext, useReducer } from 'react'
import { parseIPDRFiles } from '../utils/parser.js'
import { analyzeCase, buildGraphData } from '../utils/riskAnalysis.js'
import { sha256 } from '../utils/hash.js'
import { generateSampleFile } from '../utils/sampleData.js'

const CaseContext = createContext(null)

const initialState = {
  records: [],
  riskScores: new Map(),
  alerts: [],
  graph: { nodes: [], links: [] },
  chain: [],
  ingestLog: [],
  ingestSummary: null,
  isProcessing: false,
  activeView: 'dashboard'
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, activeView: action.view }
    case 'START_PROCESSING':
      return { ...state, isProcessing: true, ingestLog: [] }
    case 'LOG':
      return { ...state, ingestLog: [...state.ingestLog, action.entry] }
    case 'INGEST_COMPLETE': {
      const { records, riskScores, alerts, graph, summary } = action.payload
      return {
        ...state,
        records,
        riskScores,
        alerts,
        graph,
        ingestSummary: summary,
        isProcessing: false
      }
    }
    case 'ADD_CHAIN_BLOCK':
      return { ...state, chain: [...state.chain, action.block] }
    case 'RESET':
      return { ...initialState }
    default:
      return state
  }
}

export function CaseProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const addChainBlock = useCallback(async (title, detail) => {
    const prevHash = state.chain.length ? state.chain[state.chain.length - 1].hash : '0'.repeat(64)
    const contentHash = await sha256(title + detail + Date.now())
    const time = new Date()
    const hash = await sha256(prevHash + contentHash + time.toISOString())
    const block = { idx: state.chain.length, title, detail, time, prevHash, contentHash, hash }
    dispatch({ type: 'ADD_CHAIN_BLOCK', block })
    return block
  }, [state.chain])

  const processFiles = useCallback(async (fileList) => {
    dispatch({ type: 'START_PROCESSING' })
    const steps = [
      'Reading uploaded file(s)...',
      'Detecting file format (CSV / TXT / JSON)...',
      'Normalizing column schema...',
      'Extracting A-Party / B-Party pairs...',
      'Building communication graph...',
      'Running anomaly detection...',
      'Scoring suspects by risk...',
      'Writing evidence hash to custody chain...'
    ]

    try {
      dispatch({ type: 'LOG', entry: steps[0] })
      const { records, summary } = await parseIPDRFiles(fileList)
      dispatch({ type: 'LOG', entry: steps[1] })
      dispatch({ type: 'LOG', entry: steps[2] })
      dispatch({ type: 'LOG', entry: `Normalized ${records.length.toLocaleString()} records across ${summary.length} file(s).` })
      dispatch({ type: 'LOG', entry: steps[3] })
      dispatch({ type: 'LOG', entry: steps[4] })
      const graph = buildGraphData(records)
      dispatch({ type: 'LOG', entry: steps[5] })
      const { riskScores, alerts } = analyzeCase(records)
      dispatch({ type: 'LOG', entry: steps[6] })
      dispatch({ type: 'LOG', entry: `Identified ${alerts.length} alert(s) across ${riskScores.size} unique A-Party number(s).` })

      dispatch({ type: 'LOG', entry: steps[7] })
      const fileNames = summary.map((s) => s.name).join(', ')
      const prevHash = state.chain.length ? state.chain[state.chain.length - 1].hash : '0'.repeat(64)
      const title = `Dataset ingested: ${fileNames}`
      const detail = `${records.length} records normalized and analyzed.`
      const contentHash = await sha256(title + detail + Date.now())
      const time = new Date()
      const hash = await sha256(prevHash + contentHash + time.toISOString())
      dispatch({ type: 'ADD_CHAIN_BLOCK', block: { idx: state.chain.length, title, detail, time, prevHash, contentHash, hash } })

      dispatch({
        type: 'INGEST_COMPLETE',
        payload: { records, riskScores, alerts, graph, summary }
      })
    } catch (err) {
      dispatch({ type: 'LOG', entry: `ERROR: ${err.message}` })
      dispatch({ type: 'INGEST_COMPLETE', payload: { records: [], riskScores: new Map(), alerts: [], graph: { nodes: [], links: [] }, summary: [] } })
    }
  }, [state.chain])

  const loadSample = useCallback(async () => {
    dispatch({ type: 'SET_VIEW', view: 'ingest' })
    const file = generateSampleFile()
    await processFiles([file])
  }, [processFiles])

  const resetCase = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  const setView = useCallback((view) => dispatch({ type: 'SET_VIEW', view }), [])

  const value = { state, processFiles, loadSample, resetCase, setView, addChainBlock }
  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>
}

export function useCase() {
  const ctx = useContext(CaseContext)
  if (!ctx) throw new Error('useCase must be used within a CaseProvider')
  return ctx
}
