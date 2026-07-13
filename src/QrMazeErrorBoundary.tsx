import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: string | null
}

export class QrMazeErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('QR Maze failed to load', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="demo-error">
          <h2>QR Maze failed to load</h2>
          <p>{this.state.error}</p>
          <p>Try refreshing. If it persists, run <code>npm install</code> in the project folder.</p>
        </div>
      )
    }
    return this.props.children
  }
}
