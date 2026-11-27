import { Component } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from './Icons';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="container section">
        <div className="empty-box" role="alert">
          <div className="empty-ico"><Icons.AlertCircle size={26} /></div>
          <h1>Something went wrong</h1>
          <p className="muted" style={{ maxWidth: 480, marginInline: 'auto' }}>
            {this.state.message}
          </p>
          <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              <Icons.Refresh size={16} /> Reload page
            </button>
            <Link to="/" className="btn secondary" onClick={() => this.setState({ hasError: false, message: '' })}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
