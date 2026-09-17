import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Landing } from './components/Landing';
import { ErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
