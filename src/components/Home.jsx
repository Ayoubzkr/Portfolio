import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import Hero from './Hero';
import About from './About';
import Resume from './Resume';
import Skill from './Skill';
import WorksGallery from './WorksGallery';
import Contact from './Contact';
import StageErrorBoundary from './StageErrorBoundary';
import StageLoader from './StageLoader';
import { hasWebGL } from '../three/device';

// three.js + the scene live in their own chunk, loaded after the first paint
const CharacterStage = lazy(() => import('../three/CharacterStage'));

const Home = () => {
  const location = useLocation();
  const lenis = useLenis();
  const [webgl] = useState(hasWebGL);
  const [stageFailed, setStageFailed] = useState(false);
  const [mountStage, setMountStage] = useState(false);
  const use3D = webgl && !stageFailed;

  useEffect(() => {
    if (!use3D) return undefined;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const id = idle(() => setMountStage(true), { timeout: 600 });
    return () => cancel(id);
  }, [use3D]);

  useEffect(() => {
    if (location.state?.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        if (lenis) lenis.scrollTo(element);
        else element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location, lenis]);

  const onStageError = useCallback(() => setStageFailed(true), []);

  return (
    <div className="home">
      {use3D && (
        <StageErrorBoundary onError={onStageError}>
          <Suspense fallback={<StageLoader />}>
            {mountStage ? <CharacterStage onError={onStageError} /> : <StageLoader />}
          </Suspense>
        </StageErrorBoundary>
      )}

      <div className={`page-content ${use3D ? 'has-stage' : ''}`}>
        <Hero use3D={use3D} />
        <About />
        <Resume />
        <Skill />
        <WorksGallery />
        <div data-stage-end className="stage-end">
          <Contact />
        </div>
      </div>
    </div>
  );
};

export default Home;
