import { render } from 'preact';

function Boot() {
  return <p>PROMISE.EXE is booting…</p>;
}

const root = document.getElementById('app');
if (root) {
  render(<Boot />, root);
}
