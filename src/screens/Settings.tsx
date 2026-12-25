import { Link } from 'react-router-dom';
import { useSettings } from '../components/SettingsContext';
import { Tile } from '../components/tiles';
import { Card, ComingSoonButton, PageTitle } from '../components/ui';

function Toggle({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="toggle">
      <span>
        <strong>{label}</strong>
        <span className="muted small">{help}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function Settings() {
  const { settings, update } = useSettings();
  return (
    <div className="narrow">
      <PageTitle title="Settings" />
      <Card>
        <h2>Display</h2>
        <Toggle label="Light theme" help="A bright background" checked={settings.theme === 'light'} onChange={(on) => update({ theme: on ? 'light' : 'dark' })} />
        <Toggle label="Colour-blind mode" help="Blue and orange tiles with symbols" checked={settings.colourBlind} onChange={(on) => update({ colourBlind: on })} />
        <Toggle label="Reduce motion" help="Switch off animations" checked={settings.reduceMotion} onChange={(on) => update({ reduceMotion: on })} />
        <div className="preview-row" aria-label="Tile colour preview">
          <Tile letter="A" state="correct" />
          <Tile letter="B" state="present" />
          <Tile letter="C" state="absent" />
        </div>
      </Card>
      {import.meta.env.MODE === 'preview' && (
        <Card>
          <h2>Testing only</h2>
          <Toggle label="Open all levels" help="Lets you look at harder levels. Not part of the real game." checked={settings.testUnlockAll} onChange={(on) => update({ testUnlockAll: on })} />
        </Card>
      )}
      <Card>
        <h2>Sound</h2>
        <ComingSoonButton>Sound effects</ComingSoonButton>
      </Card>
      <Card>
        <h2>Account</h2>
        <p className="muted">You are playing as a guest.</p>
        <Link to="/auth" className="button button-secondary">
          Log in or sign up
        </Link>
      </Card>
    </div>
  );
}
