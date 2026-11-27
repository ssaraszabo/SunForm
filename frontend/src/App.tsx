import { SceneView } from './components/SceneView';
import { sampleGeometry, sampleSettings } from './data/sampleScene';

export default function App() {
  return <SceneView geometry={sampleGeometry} settings={sampleSettings} />;
}