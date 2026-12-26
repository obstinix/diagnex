import { Component, type ReactNode } from 'react';

/** If a part of the page fails, only that part is replaced. Without this, a chart that cannot load would take the advice with it. */
export class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
/** The last resort. It says plainly that there is no answer, so nobody takes silence as good news. */
export const Broken = () => <main className="wide" style={{ paddingTop: 48 }}><section className="banner error" role="alert"><h1>Diagnex has stopped working</h1><h2>It cannot tell you how urgent your symptoms are.</h2><p>Do not take this as good news. If you feel very unwell or are worried, call your local emergency number or ask a doctor now.</p><p><button type="button" className="outline-pill" style={{ marginTop: 16 }} onClick={() => location.reload()}>Reload</button></p></section></main>;
